package com.testautomationhub.selenium.tests.e2e;

import static org.assertj.core.api.Assertions.assertThat;

import com.testautomationhub.selenium.pages.BookPage;
import com.testautomationhub.selenium.pages.LibraryPage;
import com.testautomationhub.selenium.support.BrowserTest;
import com.testautomationhub.selenium.support.Config;
import com.testautomationhub.selenium.support.MemberBook;
import com.testautomationhub.selenium.support.SignIn;
import java.time.Duration;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.openqa.selenium.support.ui.ExpectedConditions;
import org.openqa.selenium.support.ui.WebDriverWait;

class LibraryTest extends BrowserTest {

  @Test
  @DisplayName("library loads")
  void libraryLoads() {
    LibraryPage libraryPage = new LibraryPage(driver);
    driver.get(Config.get("baseUrl") + "/library");
    assertThat(libraryPage.heading().getText()).isEqualTo("Library");
  }

  @Test
  @DisplayName("library opens a book")
  void libraryOpensABook() {
    LibraryPage libraryPage = new LibraryPage(driver);
    BookPage bookPage = new BookPage(driver);
    SignIn.as(driver, "member");
    String id = MemberBook.id(driver);
    driver.get(Config.get("baseUrl") + "/library");
    libraryPage.book("u-" + id).click();
    new WebDriverWait(driver, Duration.ofSeconds(10)).until(d -> bookPage.title().isDisplayed());
    assertThat(bookPage.title().getText()).isEqualTo(MemberBook.TITLE);
    assertThat(bookPage.startReading().isDisplayed()).isTrue();
  }

  @Test
  @DisplayName("search finds a book")
  void searchFindsABook() {
    LibraryPage libraryPage = new LibraryPage(driver);
    SignIn.as(driver, "member");
    String id = MemberBook.id(driver);
    libraryPage.open();
    libraryPage.search("pride");
    new WebDriverWait(driver, Duration.ofSeconds(10))
        .until(ExpectedConditions.urlContains("q=pride"));
    assertThat(libraryPage.searchBox().getDomProperty("value")).isEqualTo("pride");
    assertThat(libraryPage.book("u-" + id).isDisplayed()).isTrue();
    assertThat(libraryPage.count().getText()).isEqualTo("Showing 1 book");
  }

  @Test
  @DisplayName("search with no match")
  void searchWithNoMatch() {
    LibraryPage libraryPage = new LibraryPage(driver);
    libraryPage.open();
    libraryPage.search("zyxwvq");
    new WebDriverWait(driver, Duration.ofSeconds(10)).until(d -> libraryPage.books().isEmpty());
    assertThat(libraryPage.searchBox().getDomProperty("value")).isEqualTo("zyxwvq");
    assertThat(libraryPage.count().getText()).isEqualTo("Showing 0 books");
  }
}
