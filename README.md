## タイトル・キャッチコピー
- タイトル：book-sheep
- キャッチコピー：天気や気分などからあなたにピッタリの本をおすすめぇ～するWebアプリ

## アプリケーションの概要
- 今日の天気と今の気分の組み合わせから、条件に合う本を1冊提案する
- 天気は晴れ、曇り、雨、気分は嬉しい・ありがとう、むかつく・イライラ、悲しい・つらい、楽しい・ハッピーにわける
- 片方の項目が選択されていれば、本をおすすめできる
- 選択されていない場合は司書のおすすめ本が紹介される
- おすすめする本をデータベースで管理する
- 本の登録・蔵書一覧の確認・削除ができる

## 開発した背景や理由
　図書館に足を運ばない人や、なにも読みたい本がない人でも興味が持てるような本の紹介がしたいと思った。また、自分の知らない本を知るきっかけになって欲しい。
## アプリケーションのURL（本番環境がある場合）

## アプリケーションのデモ画像


## 主な使⽤技術
| Category | Technology Stack |
| :--- | :--- |
| Frontend | JavaScript, React, Vite, React Router, Axios |
| Backend | Java 21, Spring Boot, Spring Data JPA |
| Database | SQLite |
| Build tools | Maven (`mvnw`), npm |
| Design | Figma, draw.io |
| etc. | Git, GitHub |

## ER図
```mermaid
erDiagram
    天気 ||--|{ 書誌情報 : "分類"
    気分 ||--|{ 書誌情報 : "分類"
    管理者ページ ||--|{ 書誌情報 : "管理"

    管理者ページ {
        bigint id PK "管理者ID"
        string login_id "ログインID"
        string password "パスワード"
    }

    天気 {
        int id PK "天気ID"
        string weather_name "天気名"
    }

    気分 {
        int id PK "気分ID"
        string mood_name "気分名"
    }

    書誌情報 {
        bigint id PK "書籍ID"
        int weather_id FK "天気ID"
        int mood_id FK "気分ID"
        bigint admin_id FK "管理者ID"
        string title "タイトル"
        string author "著者名"
        string publisher "出版社"
        text comment "おすすめコメント"
        text synopsis "あらすじ"
        string image_file_name "表紙画像ファイル名"
    }