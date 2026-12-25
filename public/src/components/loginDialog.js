// Janela de entrar / criar conta do portal.

export class LoginDialog {
  constructor(root, accountService, { onSuccess } = {}) {
    this.root = root;
    this.accountService = accountService;
    this.onSuccess = onSuccess;
    this.form = root.querySelector("form");
    this.username = root.querySelector("#login-username");
    this.password = root.querySelector("#login-password");
    this.confirm = root.querySelector("#login-confirm");
    this.confirmRow = root.querySelector("#login-confirm-row");
    this.error = root.querySelector("#login-error");
    this.submit = root.querySelector("#login-submit");
    this.title = root.querySelector("#login-title");
    for (const tab of root.querySelectorAll("[data-login-mode]")) tab.addEventListener("click", () => this.setMode(tab.dataset.loginMode));
    root.querySelector("#login-cancel").addEventListener("click", () => this.close());
    root.addEventListener("click", (event) => { if (event.target === root) this.close(); });
    root.addEventListener("keydown", (event) => { if (event.key === "Escape") this.close(); });
    this.form.addEventListener("submit", (event) => { event.preventDefault(); this.send(); });
  }

  setMode(mode) {
    this.mode = mode;
    for (const tab of this.root.querySelectorAll("[data-login-mode]")) tab.classList.toggle("active", tab.dataset.loginMode === mode);
    this.confirmRow.hidden = mode !== "register";
    this.password.autocomplete = mode === "register" ? "new-password" : "current-password";
    this.submit.textContent = mode === "register" ? "Criar conta" : "Entrar";
    this.title.textContent = mode === "register" ? "Criar conta" : "Entrar";
    this.error.textContent = "";
  }

  open(mode = "login") {
    if (!this.accountService.serverAvailable) {
      this.setMode(mode);
      this.error.textContent = "O servidor está fora do ar agora. Dá para jogar como convidado.";
    } else {
      this.setMode(mode);
    }
    this.password.value = "";
    this.confirm.value = "";
    this.root.hidden = false;
    setTimeout(() => this.username.focus(), 30);
  }

  close() {
    this.root.hidden = true;
    this.password.value = "";
    this.confirm.value = "";
  }

  async send() {
    const username = this.username.value.trim(), password = this.password.value;
    if (!this.accountService.serverAvailable) { this.error.textContent = "O servidor está fora do ar agora. Dá para jogar como convidado."; return; }
    if (!/^[A-Za-z0-9_]{3,16}$/.test(username)) { this.error.textContent = "Usuário: de 3 a 16 letras, números ou _ (sem espaço nem acento)."; return; }
    if (password.length < 6) { this.error.textContent = "A senha precisa ter pelo menos 6 caracteres."; return; }
    if (this.mode === "register" && password !== this.confirm.value) { this.error.textContent = "As duas senhas não são iguais."; return; }
    this.submit.disabled = true;
    this.error.textContent = "";
    try {
      if (this.mode === "register") await this.accountService.register(username, password);
      else await this.accountService.login(username, password);
      this.close();
      this.onSuccess?.(this.mode);
    } catch (error) {
      this.error.textContent = error.message;
    } finally {
      this.submit.disabled = false;
    }
  }
}
