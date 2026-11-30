package com.testautomationhub.selenium.tests.e2e;

import static org.assertj.core.api.Assertions.assertThat;

import com.testautomationhub.selenium.pages.HomePage;
import com.testautomationhub.selenium.pages.LibraryPage;
import com.testautomationhub.selenium.support.BrowserTest;
import com.testautomationhub.selenium.support.SignIn;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

class SignOutTest extends BrowserTest {

  @Test
  @DisplayName("member signs out")
  void memberSignsOut() {
    LibraryPage libraryPage = new LibraryPage(driver);
    HomePage homePage = new HomePage(driver);
    SignIn.as(driver, "member");
    libraryPage.open();
    libraryPage.signOut();
    assertThat(homePage.signInLink().isDisplayed()).isTrue();
  }

  @Test
  @DisplayName("admin signs out")
  void adminSignsOut() {
    LibraryPage libraryPage = new LibraryPage(driver);
    HomePage homePage = new HomePage(driver);
    SignIn.as(driver, "admin");
    libraryPage.open();
    libraryPage.signOut();
    assertThat(homePage.signInLink().isDisplayed()).isTrue();
  }
}
