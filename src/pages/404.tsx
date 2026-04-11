import React from "react";
import { Link } from "gatsby";
import type { HeadFC } from "gatsby";

const NotFoundPage: React.FC = () => (
  <main style={{ padding: "48px", textAlign: "center" }}>
    <h1>404 - Page Not Found</h1>
    <p>
      <Link to="/">トップページへ戻る</Link>
    </p>
  </main>
);

export default NotFoundPage;

export const Head: HeadFC = () => <title>Not Found - Horror Mon</title>;
