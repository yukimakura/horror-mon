import { parseCsvContent } from "../lib/csvParser";

describe("parseCsvContent", () => {
  describe("基本的なCSV解析", () => {
    it("ヘッダーとデータ行を正しく解析する", () => {
      const csv = [
        "NOSE_X,NOSE_Y,NOSE_Z,LEFT_EYE_X,LEFT_EYE_Y,LEFT_EYE_Z",
        "0.5,0.8,0.1,0.6,0.85,0.12",
        "0.51,0.81,0.11,0.61,0.86,0.13",
      ].join("\n");

      const result = parseCsvContent(csv);

      expect(result.frames).toHaveLength(2);
      expect(result.frames[0]["NOSE_X"]).toBe(0.5);
      expect(result.frames[0]["NOSE_Y"]).toBe(0.8);
      expect(result.frames[0]["NOSE_Z"]).toBe(0.1);
      expect(result.frames[1]["LEFT_EYE_X"]).toBe(0.61);
    });

    it("キーポイント名を _X サフィックスから正しく抽出する", () => {
      const csv = [
        "NOSE_X,NOSE_Y,NOSE_Z,LEFT_EYE_X,LEFT_EYE_Y,LEFT_EYE_Z",
        "1,2,3,4,5,6",
      ].join("\n");

      const result = parseCsvContent(csv);

      expect(result.keypointNames).toEqual(["NOSE", "LEFT_EYE"]);
    });

    it("メタデータなしの場合 metadata が null になる", () => {
      const csv = "A_X,A_Y,A_Z\n1,2,3";
      const result = parseCsvContent(csv);

      expect(result.metadata).toBeNull();
    });

    it("空行をスキップする", () => {
      const csv = "A_X,A_Y,A_Z\n1,2,3\n\n4,5,6\n";
      const result = parseCsvContent(csv);

      expect(result.frames).toHaveLength(2);
    });

    it("数値でない値は 0 になる", () => {
      const csv = "A_X,A_Y,A_Z\nabc,def,ghi";
      const result = parseCsvContent(csv);

      expect(result.frames[0]["A_X"]).toBe(0);
      expect(result.frames[0]["A_Y"]).toBe(0);
    });
  });

  describe("メタデータ抽出", () => {
    it("埋め込みメタデータを正しく抽出する", () => {
      const content = [
        '===HORRORMON_META_START===',
        '{',
        '  "keypoeint_connections": [',
        '    { "from_keypoint": "NOSE", "to_keypoint": "LEFT_EYE" }',
        '  ]',
        '}',
        '===HORRORMON_META_END===',
        'NOSE_X,NOSE_Y,NOSE_Z,LEFT_EYE_X,LEFT_EYE_Y,LEFT_EYE_Z',
        '0.5,0.8,0.1,0.6,0.85,0.12',
      ].join("\n");

      const result = parseCsvContent(content);

      expect(result.metadata).not.toBeNull();
      expect(result.metadata!.keypoeint_connections).toHaveLength(1);
      expect(result.metadata!.keypoeint_connections[0].from_keypoint).toBe("NOSE");
      expect(result.metadata!.keypoeint_connections[0].to_keypoint).toBe("LEFT_EYE");
    });

    it("メタデータ除去後もCSVデータが正しく解析される", () => {
      const content = [
        '===HORRORMON_META_START===',
        '{ "keypoeint_connections": [] }',
        '===HORRORMON_META_END===',
        'A_X,A_Y,A_Z',
        '10,20,30',
        '40,50,60',
      ].join("\n");

      const result = parseCsvContent(content);

      expect(result.frames).toHaveLength(2);
      expect(result.frames[0]["A_X"]).toBe(10);
      expect(result.frames[1]["A_Z"]).toBe(60);
      expect(result.keypointNames).toEqual(["A"]);
    });

    it("不正なJSONメタデータの場合 metadata が null になる", () => {
      const content = [
        '===HORRORMON_META_START===',
        '{invalid json}',
        '===HORRORMON_META_END===',
        'A_X,A_Y,A_Z',
        '1,2,3',
      ].join("\n");

      const result = parseCsvContent(content);

      expect(result.metadata).toBeNull();
      expect(result.frames).toHaveLength(1);
    });

    it("複数の接続ペアを持つメタデータを正しく解析する", () => {
      const content = [
        '===HORRORMON_META_START===',
        '{',
        '  "keypoeint_connections": [',
        '    { "from_keypoint": "NOSE", "to_keypoint": "LEFT_EYE" },',
        '    { "from_keypoint": "NOSE", "to_keypoint": "RIGHT_EYE" },',
        '    { "from_keypoint": "LEFT_EYE", "to_keypoint": "LEFT_EAR" }',
        '  ]',
        '}',
        '===HORRORMON_META_END===',
        'NOSE_X,NOSE_Y,NOSE_Z',
        '1,2,3',
      ].join("\n");

      const result = parseCsvContent(content);

      expect(result.metadata!.keypoeint_connections).toHaveLength(3);
      expect(result.metadata!.keypoeint_connections[2].from_keypoint).toBe("LEFT_EYE");
      expect(result.metadata!.keypoeint_connections[2].to_keypoint).toBe("LEFT_EAR");
    });
  });

  describe("エッジケース", () => {
    it("_X を含まないヘッダーではキーポイントが空になる", () => {
      const csv = "col1,col2,col3\n1,2,3";
      const result = parseCsvContent(csv);

      expect(result.keypointNames).toEqual([]);
      expect(result.frames).toHaveLength(1);
    });

    it("1フレームのみのデータを正しく処理する", () => {
      const csv = "A_X,A_Y,A_Z\n100,200,300";
      const result = parseCsvContent(csv);

      expect(result.frames).toHaveLength(1);
      expect(result.frames[0]["A_X"]).toBe(100);
    });

    it("負の座標値を正しく処理する", () => {
      const csv = "A_X,A_Y,A_Z\n-1.5,-2.5,-3.5";
      const result = parseCsvContent(csv);

      expect(result.frames[0]["A_X"]).toBe(-1.5);
      expect(result.frames[0]["A_Y"]).toBe(-2.5);
    });

    it("小数点以下の精度が保持される", () => {
      const csv = "A_X,A_Y,A_Z\n0.123456789,0.987654321,0.111111111";
      const result = parseCsvContent(csv);

      expect(result.frames[0]["A_X"]).toBeCloseTo(0.123456789);
      expect(result.frames[0]["A_Y"]).toBeCloseTo(0.987654321);
    });

    it("多数のキーポイントを正しく処理する", () => {
      const names = Array.from({ length: 33 }, (_, i) => `KP${i}`);
      const header = names.flatMap((n) => [`${n}_X`, `${n}_Y`, `${n}_Z`]).join(",");
      const row = Array(33 * 3).fill("1").join(",");
      const csv = `${header}\n${row}`;

      const result = parseCsvContent(csv);

      expect(result.keypointNames).toHaveLength(33);
      expect(result.keypointNames[0]).toBe("KP0");
      expect(result.keypointNames[32]).toBe("KP32");
    });
  });
});
