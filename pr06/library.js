class Library {
  constructor({ books = [], users = [], loans = [] } = {}) {
    this.books = books;
    this.users = users;
    this.loans = loans;
    this.currentUser = null;
    this.checkAvailability();
  }

  async load() {
    const saved = localStorage.getItem("library");
    let data;
    if (saved !== null) {
      data = JSON.parse(saved);
    } else {
      try {
        data = await $.getJSON("seed.json");
      } catch (request) {
        throw new Error(request.status ? "HTTP " + request.status : "Ошибка сети");
      }
    }
    this.books = data.books;
    this.users = data.users;
    this.loans = data.loans;
    this.currentUser = this.users.find(user => user.id === data.currentUserId) || null;
    this.checkAvailability();
  }

  save() {
    localStorage.setItem("library", JSON.stringify({
      books: this.books,
      users: this.users,
      loans: this.loans,
      currentUserId: this.currentUser?.id ?? null
    }));
  }

  find({ query = "", genre = "", sortKey, sortDir = 1 } = {}) {
    const text = query.trim().toLowerCase();
    const result = this.books.filter(book =>
      (!genre || book.genre === genre) &&
      (book.title.toLowerCase().includes(text) || book.author.toLowerCase().includes(text))
    );
    // filter вернул новый массив. Порядок исходных книг не меняется.
    if (sortKey) {
      result.sort((a, b) => {
        const left = a[sortKey];
        const right = b[sortKey];
        const diff = typeof left === "number" ? left - right : left.localeCompare(right, "ru");
        return diff * sortDir;
      });
    }
    return result;
  }

  takeBook(bookId) {
    if (!this.currentUser) throw new Error("Войдите, чтобы взять книгу");
    const book = this.books.find(item => item.id === bookId);
    if (!book) throw new Error("Книга не найдена");
    if (!book.available) throw new Error("Книга уже выдана");
    const loan = {
      id: Math.max(0, ...this.loans.map(item => item.id)) + 1,
      userId: this.currentUser.id,
      bookId,
      takenAt: new Date().toISOString().slice(0, 10),
      returnedAt: null,
      rating: null
    };
    this.loans.push(loan);
    book.available = false;
    this.save();
    return loan;
  }

  getActiveLoans(userId) {
    return this.loans.filter(loan => loan.userId === userId && !loan.returnedAt);
  }

  // В исходном каталоге книга №2 доступна, хотя есть незакрытая выдача.
  checkAvailability() {
    for (const loan of this.loans) {
      if (loan.returnedAt) continue;
      const book = this.books.find(item => item.id === loan.bookId);
      if (book) book.available = false;
    }
  }

  login(login, password) {
    const user = this.users.find(item => item.login === login && item.password === password);
    if (!user) throw new Error("Неверный логин или пароль");
    this.currentUser = user;
    this.save();
  }

  logout() {
    this.currentUser = null;
    this.save();
  }

  addBook(data) {
    const title = (data.title || "").trim();
    const author = (data.author || "").trim();
    const year = Number(data.year);
    if (title.length < 2) throw new Error("Введите название длиной от двух символов");
    if (!author) throw new Error("Укажите автора");
    if (!Number.isInteger(year) || year < 1450 || year > 2026) {
      throw new Error("Укажите целый год от 1450 до 2026");
    }
    if (!["Роман", "Фантастика", "Повесть"].includes(data.genre)) {
      throw new Error("Выберите жанр из списка");
    }
    const book = {
      id: Math.max(0, ...this.books.map(item => item.id)) + 1,
      title, author, year, genre: data.genre,
      condition: data.condition, available: Boolean(data.available), rating: 0
    };
    this.books.push(book);
    this.save();
    return book;
  }

  getHistory(userId) {
    return this.loans.filter(loan => loan.userId === userId && loan.returnedAt);
  }

  returnBook(bookId) {
    if (!this.currentUser) throw new Error("Сначала войдите");
    const loan = this.getActiveLoans(this.currentUser.id).find(item => item.bookId === bookId);
    if (!loan) throw new Error("У вас нет этой книги");
    loan.returnedAt = new Date().toISOString().slice(0, 10);
    const book = this.books.find(item => item.id === bookId);
    book.available = true;
    this.save();
  }

  rateLoan(loanId, rating) {
    if (!this.currentUser) throw new Error("Сначала войдите");
    const loan = this.getHistory(this.currentUser.id).find(item => item.id === loanId);
    if (!loan) throw new Error("Оценить можно только свою возвращённую книгу");
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      throw new Error("Оценка должна быть целым числом от 1 до 5");
    }
    loan.rating = rating;
    this.save();
  }
}
