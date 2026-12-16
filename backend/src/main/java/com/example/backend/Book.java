// このファイルが所属するパッケージの宣言
package com.example.backend;

// データベースのテーブルやカラムとJavaクラスを紐づけるためのJPA（Jakarta Persistence API）のアノテーションを読み込む
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;

/**
 * 書籍データ1冊分の設計図となるエンティティ（Entity）クラス
 * このクラスの構造をもとに、データベース上に「book」テーブルと各カラムが自動生成される
 */
@Entity // このクラスがデータベースのテーブルに対応することを示す目印
public class Book {

    /**
     * 各書籍を一意に識別するための主キー（背番号のような通し番号）
     */
    @Id // この項目がテーブルの主キー（Primary Key）であることを指定
    @GeneratedValue(strategy = GenerationType.IDENTITY) // 新規登録時にDB側で 1, 2, 3... と自動で連番を振る設定
    private Long id;

    // 書籍の基本情報および選書条件を保持するフィールド（DBの各カラムになる）
    private String title;           // タイトル
    private String author;          // 著者名
    private String publisher;       // 出版社
    private String weather;         // 合う天気（晴れ・曇り・雨）
    private String mood;            // 合う気分（感情タグ）

    // 通常String型は最大255文字までだが、長文のコメントを保存できるように最大1000文字へ拡張
    @Column(length = 1000)
    private String comment;         // おすすめコメント

    // 長文のあらすじを保存できるように最大2000文字へ拡張
    @Column(length = 2000)
    private String synopsis;        // あらすじ

    private String imageFileName;   // 表紙画像ファイル名（未登録時は空文字）

    /**
     * 引数なしのデフォルトコンストラクタ
     * JPA（データベースからデータを取り出してBookオブジェクトを復元する仕組み）や
     * JSON変換処理が内部で自動的に使用するために必須となる
     */
    public Book() {}

    /**
     * 新しい書籍データを作成する際に使うコンストラクタ（初期データ投入時などに使用）
     * ※idはデータベース側で自動採番されるため引数には含めない
     */
    public Book(String title, String author, String publisher, String weather, String mood, String comment, String synopsis, String imageFileName) {
        this.title = title;
        this.author = author;
        this.publisher = publisher;
        this.weather = weather;
        this.mood = mood;
        this.comment = comment;
        this.synopsis = synopsis;
        this.imageFileName = imageFileName;
    }

    // -------------------------------------------------------------------------
    // ゲッター（Getter）メソッド群
    // privateな各フィールドの値を外部から読み取るために用意する。
    // Spring Boot がフロントエンドへデータを JSON 形式で返す際にも、これらのゲッターが自動的に使われる。
    // -------------------------------------------------------------------------

    public Long getId() { return id; }
    public String getTitle() { return title; }
    public String getAuthor() { return author; }
    public String getPublisher() { return publisher; }
    public String getWeather() { return weather; }
    public String getMood() { return mood; }
    public String getComment() { return comment; }
    public String getSynopsis() { return synopsis; }
    public String getImageFileName() { return imageFileName; }
}