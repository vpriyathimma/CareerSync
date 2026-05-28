import time

import pytest
from selenium import webdriver
from selenium.webdriver import ChromeOptions
from selenium.webdriver.common.by import By
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver.support.ui import WebDriverWait


@pytest.mark.ui
@pytest.mark.smoke
def test_ui_smoke_login_create_delete(base_url: str) -> None:
    options = ChromeOptions()
    options.add_argument("--headless=new")
    options.add_argument("--window-size=1440,1000")
    options.add_argument("--no-sandbox")
    options.add_argument("--disable-dev-shm-usage")

    driver = webdriver.Chrome(options=options)
    wait = WebDriverWait(driver, 20)

    suffix = str(int(time.time() * 1000))
    company = f"Pytest Selenium Co {suffix}"
    role = f"Pytest UI Intern {suffix}"

    try:
        driver.get(f"{base_url}/login")

        email = wait.until(EC.presence_of_element_located((By.CSS_SELECTOR, "input[name='email']")))
        email.clear()
        email.send_keys("demo@tracker.app")

        password = driver.find_element(By.CSS_SELECTOR, "input[name='password']")
        password.clear()
        password.send_keys("demo1234")

        driver.find_element(By.XPATH, "//button[normalize-space()='Log in']").click()

        wait.until(EC.url_contains("/dashboard"))
        wait.until(EC.presence_of_element_located((By.XPATH, "//*[contains(normalize-space(), 'Welcome back')]")))

        driver.find_element(By.XPATH, "//button[normalize-space()='Create new application']").click()

        company_input = wait.until(EC.presence_of_element_located((By.CSS_SELECTOR, "input[name='company']")))
        company_input.clear()
        company_input.send_keys(company)

        role_input = driver.find_element(By.CSS_SELECTOR, "input[name='role']")
        role_input.clear()
        role_input.send_keys(role)

        driver.find_element(By.CSS_SELECTOR, "textarea[name='notes']").send_keys("Created from pytest selenium smoke test")
        driver.find_element(By.XPATH, "//button[normalize-space()='Create application']").click()

        wait.until(EC.presence_of_element_located((By.XPATH, f"//*[normalize-space()='{company}']")))

        delete_button = driver.find_element(
            By.XPATH,
            f"//article[.//*[normalize-space()='{company}']]//button[normalize-space()='Delete']",
        )
        driver.execute_script("arguments[0].scrollIntoView({ block: 'center' });", delete_button)
        delete_button.click()

        wait.until(EC.alert_is_present())
        alert = driver.switch_to.alert
        alert.accept()

        wait.until(EC.staleness_of(delete_button))
        remaining = driver.find_elements(
            By.XPATH,
            f"//article[.//*[normalize-space()='{company}']]//button[normalize-space()='Delete']",
        )
        assert len(remaining) == 0
    finally:
        driver.quit()
