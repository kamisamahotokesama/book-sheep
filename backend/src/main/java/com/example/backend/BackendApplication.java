// このファイルが所属するパッケージ（フォルダの住所のようなもの）の宣言
package com.example.backend;

// Spring Boot アプリケーションを起動するための機能を読み込む
import org.springframework.boot.SpringApplication;
// Spring Boot の自動設定や部品の自動検出を行うためのアノテーションを読み込む
import org.springframework.boot.autoconfigure.SpringBootApplication;

/**
 * バックエンドアプリケーションの起動用メインクラス（アプリの入り口・電源スイッチ）
 * このファイルを実行することで、Spring Boot の内蔵サーバー（ポート8080など）が立ち上がる
 */
@SpringBootApplication // Spring Boot のアプリであることを宣言し、各種設定を自動化する目印
public class BackendApplication {

	/**
	 * Java プログラムを実行したときに最初に呼び出されるメインメソッド
	 *
	 * @param args 起動時にコマンドラインから渡される引数
	 */
	public static void main(String[] args) {
		// BackendApplication を起点として Spring Boot アプリケーションを起動する
		SpringApplication.run(BackendApplication.class, args);
	}

}