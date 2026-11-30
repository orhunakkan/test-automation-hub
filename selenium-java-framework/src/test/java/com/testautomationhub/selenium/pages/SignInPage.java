package com.testautomationhub.selenium.pages;

import com.testautomationhub.selenium.support.Config;
import java.time.Duration;
import org.openqa.selenium.By;
import org.openqa.selenium.JavascriptExecutor;
import org.openqa.selenium.WebDriver;
import org.openqa.selenium.WebElement;
import org.openqa.selenium.support.ui.WebDriverWait;

public class SignInPage {

  private static final By USERNAME = By.cssSelector("[data-testid=username]");
  private static final By PASSWORD = By.cssSelector("[data-testid=password]");
  private static final By SUBMIT = By.cssSelector("[data-testid=sign-in]");
  private static final By ERROR = By.cssSelector("[data-testid=sign-in-error]");
  private static final String HYDRATED = "return document.documentElement.dataset.hydrated";

  private final WebDriver driver;

  public SignInPage(WebDriver driver) {
    this.driver = driver;
  }

  public void open() {
    driver.get(Config.get("baseUrl") + "/login");
    JavascriptExecutor js = (JavascriptExecutor) driver;
    new WebDriverWait(driver, Duration.ofSeconds(10))
        .until(d -> "true".equals(js.executeScript(HYDRATED)));
  }

  public void signIn(String username, String password) {
    driver.findElement(USERNAME).sendKeys(username);
    driver.findElement(PASSWORD).sendKeys(password);
    driver.findElement(SUBMIT).click();
  }

  public WebElement submit() {
    return driver.findElement(SUBMIT);
  }

  public WebElement error() {
    return driver.findElement(ERROR);
  }
}
