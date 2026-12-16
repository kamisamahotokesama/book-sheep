// このファイルが所属するパッケージの宣言
package com.example.backend;

// 複数の設定値や書籍データをまとめるための List を読み込む
import java.util.List;
// アプリ起動直後に1回だけ処理を実行させるための機能（初期データ投入用）を読み込む
import org.springframework.boot.CommandLineRunner;
// Spring に設定や部品を登録するためのアノテーションを読み込む
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
// Spring Security のアクセス制御ルールを組み立てるためのクラスを読み込む
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.web.SecurityFilterChain;
// CORS（フロントエンドとバックエンドの異なるポート間での通信許可）を設定するためのクラスを読み込む
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

/**
 * アプリ全体の「セキュリティ設定」「フロントエンドとの通信許可（CORS）」「初期データの投入」をまとめた設定クラス
 */
@Configuration // このクラスが Spring の設定ファイルであることを示す目印
public class SecurityConfig {

    /**
     * Spring Security のアクセス制御ルールを設定するメソッド
     * デフォルトでは全APIにログイン認証がかかってしまうため、フロントエンドから自由に通信できるよう設定を調整する
     */
    @Bean // このメソッドが返す設定オブジェクトを Spring に登録して有効化する
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http
            // 下で定義した CORS 設定（React からの通信許可）を有効にする
            .cors(cors -> cors.configurationSource(corsConfigurationSource()))
            // CSRF対策（フォーム送信の不正防止機能）を無効化する
            // ※React から REST API（POST / DELETE など）で直接通信する構成では無効にするのが一般的
            .csrf(csrf -> csrf.disable())
            // すべての URL へのアクセスを認証なしで許可する（管理者ログインは現在フロントエンド側で制御）
            .authorizeHttpRequests(auth -> auth.anyRequest().permitAll());
        // 組み立てたセキュリティ設定を確定して返す
        return http.build();
    }

    /**
     * CORS（クロスオリジン通信）の許可ルールを設定するメソッド
     * フロントエンド（ポート5173）とバックエンド（ポート8080）は別の住所（オリジン）とみなされるため、
     * ここで「5173からのアクセスなら通していいよ」と許可を出しておく必要がある
     */
    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration config = new CorsConfiguration();
        // アクセスを許可するフロントエンドのURL（Vite開発サーバー）を指定
        config.setAllowedOrigins(List.of("http://localhost:5173"));
        // 許可するHTTPメソッド（取得・登録・更新・削除）を指定
        config.setAllowedMethods(List.of("GET", "POST", "PUT", "DELETE"));
        // 許可するHTTPヘッダー（Content-Type などすべて許可）を指定
        config.setAllowedHeaders(List.of("*"));

        // 上記のルールをバックエンドのすべてのAPIパス（/**）に適用する
        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", config);
        return source;
    }

    /**
     * バックエンド起動時に自動で初期データ（サンプル書籍6冊）を登録するメソッド
     * データベースが空っぽの状態で起動したときだけ動作するため、再起動のたびに重複登録されるのを防げる
     *
     * @param repository データベースへ保存するために Spring から自動注入される BookRepository
     */
    @Bean
    public CommandLineRunner initData(BookRepository repository) {
        return args -> {
            // データベース内の書籍件数が「0件（空）」の場合のみ、初期データ6冊を一括登録する
            if (repository.count() == 0) {
                repository.saveAll(List.of(
                    // 1冊目：晴れ × 嬉しい・ありがとう
                    new Book(
                        "西の魔女が死んだ", "梨木香歩", "新潮社", "晴れ", "嬉しい・ありがとう",
                        "初夏の森の空気とハーブの香りが漂う、穏やかな喜びと感謝に満ちた一冊です。",
                        "中学に進んで間もなく登校拒否になったまいは、自然豊かな田舎で暮らすおばあちゃんのもとで「魔女修行」を始める。",
                        ""
                    ),
                    // 2冊目：晴れ × 楽しい・ハッピー
                    new Book(
                        "夜は短し歩けよ乙女", "森見登美彦", "KADOKAWA", "晴れ", "楽しい・ハッピー",
                        "京都の街を駆け抜ける不思議な夜の大冒険。ページをめくる手が止まらない楽しい物語です。",
                        "クラブの後輩「黒髪の乙女」に思いを寄せる先輩は、彼女の目に留まるべく京都の夜の街で奇想天外な出来事に巻き込まれていく。",
                        ""
                    ),
                    // 3冊目：曇り × 嬉しい・ありがとう
                    new Book(
                        "舟を編む", "三浦しをん", "光文社", "曇り", "嬉しい・ありがとう",
                        "言葉の海を渡る人々の静かで熱い情熱と、辞書が完成する瞬間の深い喜びに触れられる一冊。",
                        "出版社の辞書編集部に異動となった真面目な青年・馬締光也が、個性豊かな仲間とともに新しい辞書『大渡海』の完成を目指す。",
                        ""
                    ),
                    // 4冊目：曇り × むかつく・イライラ
                    new Book(
                        "マスカレード・ホテル", "東野圭吾", "集英社", "曇り", "むかつく・イライラ",
                        "理不尽やモヤモヤした気持ちをスカッと吹き飛ばす、一流ホテルを舞台にした痛快ミステリー。",
                        "連続殺人事件の次の犯行現場と予告された高級ホテル・コルテシア東京に、刑事・新田浩介がホテルマンに扮して潜入捜査を行う。",
                        ""
                    ),
                    // 5冊目：雨 × 悲しい・つらい
                    new Book(
                        "キッチン", "吉本ばなな", "新潮社", "雨", "悲しい・つらい",
                        "雨音を聞きながらそっと寄り添ってくれる、喪失と再生を描いた優しい物語です。",
                        "天涯孤独になったみかげは、亡き祖母の知り合いである田辺雄一とその母・えり子の家に居候し、台所の温もりの中で少しずつ立ち直っていく。",
                        ""
                    ),
                    // 6冊目：雨 × 楽しい・ハッピー
                    new Book(
                        "珈琲店タレーランの事件簿", "岡崎琢磨", "宝島社", "雨", "楽しい・ハッピー",
                        "温かいコーヒーを片手に、雨の日に楽しく謎解きを味わえる日常の謎ミステリー。",
                        "京都の路地裏にある珈琲店「タレーラン」を舞台に、バリスタの切間美星が常連客の持ち込む日常の不思議な謎を鮮やかに解き明かす。",
                        ""
                    )
                ));
            }
        };
    }
}