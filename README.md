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
<br>工夫した点
- 選択肢を選ぶだけで簡単におすすめ本が表示されるようにした
- 本の登録削除は管理者ページで行うようにした
- 管理者ページにはログイン機能をつけて、一般ユーザーが勝手に書き換えられないようにしている
- 本の登録機能を実装し、手動で本を登録するようにした
- 登録した本の一覧を検索や並び替えができるようにした
<br>苦労した点
- 選択肢とおすすめ本の連携が難しかった
- 本の登録とデータベースの連携が難しかった
<br>つまずいた点
- マスコットキャラクターを作ったが、表示がうまくいかず、今回は時間がなかったので諦めた
<br>今後実装したい点
- 書誌情報を手入力以外に、国会図書館のデータを使えるようにしたい
- おすすめ本ページに書影を表示できるようにしたい
- 全国の図書館のURLを乗せれば、おすすめ本がどの図書館にあるか検索できる

## アプリケーションのURL（本番環境がある場合）
- 本番環境は未公開（ローカル環境での動作確認のため、以下に全画面のデモ画像を掲載しています）

## アプリケーションのデモ画像
### 1. トップページ（`/`）
![トップページ](docs/images/01_top.png)

### 2. 条件入力画面（`/select`）
![条件入力画面](docs/images/02_select.png)

### 3. おすすめ本紹介画面（`/result`）
![おすすめ本紹介画面](docs/images/03_result.png)

### 4. 管理者ログイン画面（`/login`）
![管理者ログイン画面](docs/images/04_login.png)

### 5. 管理者メニュー画面（`/admin`）
![管理者メニュー画面](docs/images/05_admin_menu.png)

### 6. 書誌情報管理画面：新規登録フォーム（`/admin/books`）
![書誌情報管理画面（新規登録）](docs/images/06_admin_books_form.png)

### 7. 書誌情報管理画面：検索・蔵書一覧（`/admin/books`）
![書誌情報管理画面（検索・蔵書一覧）](docs/images/07_admin_books_list.png)


## 主な使⽤技術
| Category | Technology Stack |
| :--- | :--- |
| Frontend | JavaScript, React, Vite, React Router, Axios, CSS |
| Backend | Java 21, Spring Boot, Spring Data JPA, Spring Security |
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
```

## インフラ構成図（システム構成図）
※本アプリはローカル環境での動作を前提としているため、PC内の各コンポーネント間の連携構成を記載しています。

```mermaid
flowchart LR
    User["ユーザー / 管理者<br/>（Webブラウザ）"]

    subgraph Local ["ローカル環境（PC）"]
        Frontend["Frontend<br/>React / Vite<br/>（localhost:5173）"]
        Backend["Backend<br/>Java 21 / Spring Boot<br/>Spring Security / JPA<br/>（localhost:8080）"]
        DB[("Database<br/>SQLite<br/>（book-sheep.db）")]
    end

    User <-->|"画面操作<br/>（HTTP）"| Frontend
    Frontend <-->|"選書・管理・認証<br/>（REST API / JSON）"| Backend
    Backend <-->|"データ操作<br/>（SQL / JPA）"| DB
```

- **Frontend（React / Vite）**：画面表示とユーザー操作を受け付け、Axios を用いてバックエンドの REST API と通信する
- **Backend（Spring Boot）**：天気・気分に応じた選書処理、Spring Security による管理者認証、Spring Data JPA を用いたデータ操作を行う
- **Database（SQLite）**：書籍データおよび管理者アカウント情報を `book-sheep.db` に保存・管理する

## ローカル環境での起動方法

### 必要環境
- Java 21
- Node.js（npm）
- SQLite（リポジトリ内のデータベースファイルを使用するため、別途DBの構築作業は不要です）
- Git

### インストール・起動手順

```bash
# 1. リポジトリをクローン
git clone [https://github.com/kamisamahotokesama/book-sheep.git](https://github.com/kamisamahotokesama/book-sheep.git)
cd book-sheep

# 2. バックエンド (Spring Boot) を起動
cd backend
./mvnw spring-boot:run
# ※ Windows（コマンドプロンプト）の場合は mvnw.cmd spring-boot:run
# http://localhost:8080 で起動します

# 3. フロントエンド (React) を起動（別のターミナルを開いて実行）
cd frontend
npm install
npm run dev
# http://localhost:5173 で起動します
```

### 動作確認用アカウント（管理者ログイン）
- ブラウザで `http://localhost:5173/` にアクセスするとアプリを利用できます。
- 管理者画面（`http://localhost:5173/login`）は以下のアカウントでログインできます。
  - ログインID：`admin`
  - パスワード：`sheep1234`