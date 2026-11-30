package com.testautomationhub.selenium.pages;

import org.openqa.selenium.By;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.WebElement;

public class HomePage {

  private static final By SIGN_IN_LINK = By.cssSelector("[data-testid=home-header-sign-in]");

  private final WebDriver driver;

  public HomePage(WebDriver driver) {
    this.driver = driver;
  }

  public WebElement signInLink() {
    return driver.findElement(SIGN_IN_LINK);
  }
}
