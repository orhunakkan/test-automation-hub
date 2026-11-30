package com.testautomationhub.selenium.support;

import static io.restassured.RestAssured.given;

import com.testautomationhub.selenium.pages.MyBooksPage;
import io.restassured.http.ContentType;
import io.restassured.response.Response;
import io.restassured.specification.RequestSpecification;
import java.io.IOException;
import java.io.InputStream;
import java.io.UncheckedIOException;
import java.net.URI;
import org.openqa.selenium.WebDriver;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

public final class MemberBook {

  private static final JsonNode CONTENT = readContent();
  public static final String TITLE = CONTENT.get("book").get("title").asString();

  private static String id;

  private MemberBook() {}

  public static synchronized String id(WebDriver driver) {
    if (id == null) {
      MyBooksPage myBooksPage = new MyBooksPage(driver);
      myBooksPage.open();
      id = myBooksPage.bookId(TITLE).orElseGet(MemberBook::importBook);
    }
    return id;
  }

  private static String importBook() {
    URI base = URI.create(Config.get("baseUrl"));
    RequestSpecification request =
        given()
            .baseUri(base.toString())
            .cookie("__Host-session", SignIn.sessionCookie("member"))
            .header("Origin", base.getScheme() + "://" + base.getAuthority())
            .contentType(ContentType.JSON);
    Response started = request.body(CONTENT.get("book").toString()).post("/account/books/new");
    check(started, 201, "/account/books/new");
    String bookId = started.path("id");
    JsonNode chapters = CONTENT.get("chapters");
    for (int position = 0; position < chapters.size(); position++) {
      String path = "/account/books/" + bookId + "/chapters/" + position;
      check(request.body(chapters.get(position).toString()).post(path), 200, path);
    }
    String finish = "/account/books/" + bookId + "/finish";
    check(request.body("").post(finish), 200, finish);
    return bookId;
  }

  private static void check(Response response, int status, String path) {
    if (response.statusCode() != status) {
      throw new IllegalStateException(
          "Book import failed: POST " + path + " returned " + response.statusCode());
    }
  }

  private static JsonNode readContent() {
    try (InputStream stream = MemberBook.class.getResourceAsStream("/pride-and-prejudice.json")) {
      return JsonMapper.builder().build().readTree(stream);
    } catch (IOException e) {
      throw new UncheckedIOException(e);
    }
  }
}
