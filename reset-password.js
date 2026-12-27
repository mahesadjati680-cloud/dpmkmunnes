const resetLoginPanel = document.querySelector("#login-panel");
const resetLoginStatus = document.querySelector("#login-status");
const resetPasswordPanel = document.querySelector("#password-reset-panel");
const resetPasswordForm = document.querySelector("#password-reset-form");
const resetPasswordStatus = document.querySelector("#password-reset-status");

function setResetStatus(message, isSuccess = false) {
  resetPasswordStatus.textContent = message;
  resetPasswordStatus.classList.toggle("is-success", isSuccess);
}

async function submitPasswordReset(payload) {
  const response = await fetch("/api/admin/password/reset", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "same-origin",
    body: JSON.stringify(payload),
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error || "Pemulihan kata sandi gagal.");
  return result;
}

document.querySelector("#forgot-password-button").addEventListener("click", () => {
  resetLoginPanel.hidden = true;
  resetPasswordPanel.hidden = false;
  setResetStatus("");
  document.querySelector("#reset-username").focus();
});

document.querySelector("#back-to-login-button").addEventListener("click", () => {
  resetPasswordPanel.hidden = true;
  resetLoginPanel.hidden = false;
  resetLoginStatus.textContent = "";
  document.querySelector("#login-username").focus();
});

resetPasswordForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const submitButton = resetPasswordForm.querySelector('button[type="submit"]');
  submitButton.disabled = true;
  setResetStatus("");

  const formData = new FormData(resetPasswordForm);
  const password = formData.get("password");
  if (password !== formData.get("passwordConfirm")) {
    setResetStatus("Kata sandi baru tidak sama.");
    submitButton.disabled = false;
    return;
  }

  try {
    await submitPasswordReset({
      username: formData.get("username"),
      email: formData.get("email"),
      resetCode: formData.get("resetCode"),
      password,
    });
    resetPasswordForm.reset();
    resetPasswordPanel.hidden = true;
    resetLoginPanel.hidden = false;
    resetLoginStatus.textContent = "Kata sandi berhasil diperbarui. Silakan masuk.";
    resetLoginStatus.classList.add("is-success");
  } catch (error) {
    setResetStatus(error.message);
  } finally {
    submitButton.disabled = false;
  }
});
