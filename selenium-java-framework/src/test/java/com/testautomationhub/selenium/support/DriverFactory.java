package com.testautomationhub.selenium.support;

import org.openqa.selenium.WebDriver;
import org.openqa.selenium.chrome.ChromeDriver;
import org.openqa.selenium.chrome.ChromeOptions;
import org.openqa.selenium.firefox.FirefoxDriver;
import org.openqa.selenium.firefox.FirefoxOptions;

public final class DriverFactory {

  private DriverFactory() {}

  public static WebDriver create() {
    String browser = Config.get("browserName");
    boolean headless = Boolean.parseBoolean(Config.get("headless"));
    boolean noSandbox = Boolean.parseBoolean(Config.get("noSandbox"));
    return switch (browser) {
      case "chromium" -> {
        ChromeOptions options = new ChromeOptions();
        options.setCapability("webSocketUrl", true);
        options.addArguments("--window-size=1280,720");
        if (headless) options.addArguments("--headless=new");
        if (noSandbox) options.addArguments("--no-sandbox");
        yield new ChromeDriver(options);
      }
      case "firefox" -> {
        FirefoxOptions options = new FirefoxOptions();
        options.addArguments("-width=1280", "-height=720");
        if (headless) options.addArguments("-headless");
        yield new FirefoxDriver(options);
      }
      default -> throw new IllegalArgumentException("Unsupported browser: " + browser);
    };
  }
}
