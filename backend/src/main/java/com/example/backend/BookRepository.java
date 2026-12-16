// このファイルが所属するパッケージの宣言
package com.example.backend;

// 検索結果として複数の書籍データをまとめて返すための List を読み込む
import java.util.List;
// データベース操作（登録・検索・更新・削除）の基本機能が詰まった Spring Data JPA のインターフェースを読み込む
import org.springframework.data.jpa.repository.JpaRepository;

/**
 * データベースの「book」テーブルへのアクセス（SQL実行）を担当するリポジトリ（Repository）インターフェース
 *
 * JpaRepository<Book, Long> を継承（extends）するだけで、
 * 「Book エンティティを扱い、主キー（id）の型は Long である」という設定になり、
 * SQLを1行も書かずに findAll()（全件取得）・save()（登録）・deleteById()（削除）などの
 * 基本的なデータベース操作メソッドが自動的に使えるようになる。
 */
public interface BookRepository extends JpaRepository<Book, Long> {

    /**
     * 指定された「天気」と「気分」の両方に一致する本をデータベースから検索するメソッド
     *
     * Spring Data JPA の命名規則（クエリメソッド機能）により、
     * 「findBy + 項目名 + And + 項目名」とメソッド名を書くだけで、
     * 裏側で自動的に「WHERE weather = ? AND mood = ?」に相当するSQLが生成・実行される。
     *
     * @param weather 検索条件となる天気（例："晴れ"）
     * @param mood    検索条件となる気分（例："嬉しい・ありがとう"）
     * @return 条件に一致した書籍データのリスト（見つからない場合は空のリスト）
     */
    List<Book> findByWeatherAndMood(String weather, String mood);
}