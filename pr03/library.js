class Library {
  constructor({ books, users, loans }) {
    this.books = books;
    this.users = users;
    this.loans = loans;
    this.currentUser = null;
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
    return loan;
  }

  getActiveLoans(userId) {
    return this.loans.filter(loan => loan.userId === userId && !loan.returnedAt);
  }
}
