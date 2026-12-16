// このファイルが所属するパッケージの宣言
package com.example.backend;

// 複数データをまとめるListと、ランダム選書に使うRandomクラスを読み込む
import java.util.List;
import java.util.Random;
// HTTPリクエスト（GET / POST / DELETE など）を受け取るためのSpringのアノテーション群を読み込む
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/**
 * フロントエンド（React）からのリクエストを受け付けるAPIの窓口クラス（コントローラー）
 * 画面からの注文を受け取り、BookRepositoryを使ってデータベースを操作し、結果をJSON形式で返す
 */
@RestController // このクラスがJSON形式のデータを返すWeb API用のコントローラーであることを示す
@RequestMapping("/api/books") // このクラス内のすべてのAPIのURL先頭を「/api/books」に統一する
public class BookController {

    // データベース操作を担当するリポジトリ（コンストラクタで受け取り、後から書き換え不可にする）
    private final BookRepository bookRepository;
    // 候補の本が複数ある場合に、ランダムで1冊選ぶための乱数生成器
    private final Random random = new Random();

    /**
     * コンストラクタ（依存性注入：DI）
     * Spring Boot が自動で用意した BookRepository の部品を受け取ってセットする
     */
    public BookController(BookRepository bookRepository) {
        this.bookRepository = bookRepository;
    }

    /**
     * 全件取得API（管理画面の蔵書一覧表示用）
     * 呼び出しURL：GET /api/books
     */
    @GetMapping
    public List<Book> getAllBooks() {
        // データベースに保存されているすべての書籍データをリストで取得して返す
        return bookRepository.findAll();
    }

    /**
     * 天気と気分に合う本を「1冊だけ」返すおすすめ選書API
     * 呼び出しURL：GET /api/books/recommend?weather=晴れ&mood=嬉しい・ありがとう
     *
     * @param weather URLのパラメータ（?weather=...）から受け取る天気
     * @param mood    URLのパラメータ（&mood=...）から受け取る気分
     */
    @GetMapping("/recommend")
    public Book recommendOneBook(
            @RequestParam("weather") String weather,
            @RequestParam("mood") String mood) {

        // 指定された天気と気分に一致する本をデータベースから検索する
        List<Book> matched = bookRepository.findByWeatherAndMood(weather, mood);
        // 動作確認・デバッグ用に、受け取った条件とヒット件数をターミナル（コンソール）へ出力する
        System.out.println("受信パラメータ -> 天気: [" + weather + "], 気分: [" + mood + "] / ヒット件数: " + matched.size());

        // 条件に一致する本が1冊以上見つかった場合は、その中からランダムで1冊選んで返す
        if (!matched.isEmpty()) {
            return matched.get(random.nextInt(matched.size()));
        }
        // 条件に合う本が1冊もなかった場合（未選択時など）は、登録されている全書籍からランダムで1冊返す
        List<Book> all = bookRepository.findAll();
        // データベース自体が空（0件）なら null を返し、1冊以上あればランダムで1冊返す
        return all.isEmpty() ? null : all.get(random.nextInt(all.size()));
    }

    /**
     * 新しい本をデータベースに登録するAPI（管理画面の登録フォーム用）
     * 呼び出しURL：POST /api/books
     *
     * @param newBook フロントエンドから送信されたJSONデータをBookオブジェクトに自動変換したもの
     */
    @PostMapping
    public Book addBook(@RequestBody Book newBook) {
        // 受け取った書籍データをデータベースへ保存し、自動採番されたID付きのデータを返す
        return bookRepository.save(newBook);
    }

    /**
     * 指定したIDの本をデータベースから削除するAPI（管理画面の削除ボタン用）
     * 呼び出しURL：DELETE /api/books/{id}（例：DELETE /api/books/3）
     *
     * @param id URLの末尾（{id}部分）から受け取る削除対象の書籍ID
     */
    @DeleteMapping("/{id}")
    public void deleteBook(@PathVariable("id") Long id) {
        // 指定されたIDに一致する書籍レコードをデータベースから削除する
        bookRepository.deleteById(id);
    }
}