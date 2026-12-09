// manipulate_api_data.js - Using DOT NOTATION only
// Run: node manipulate_api_data.js

// 1. Store the API URL in an OBJECT, then access it with dot notation
const api = {
  base: "https://matthew-dean-brown.github.io/lifechoices_api",
};

async function getData(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Failed to fetch ${url}: ${response.status}`);
  return response.json();
}

async function main() {
  // The API serves books, authors, and loans together in one JSON object.
  const data = await getData(api.base);
  const books = data.books;
  const authors = data.authors;
  const loans = data.loans;

  console.log("📚 Fetched " + books.length + " books");

  // TODO: filter() - only Fantasy books - using book.genre with DOT NOTATION
  const fantasyBooks = books.filter(function (book) {
    return book.genre.toLowerCase() === "fantasy";
  });
  console.log("🧙 Fantasy Books:", fantasyBooks);

  // TODO: sort() - by rating, highest first - using book.rating
  const booksByRating = [...books].sort(function (a, b) {
    return b.rating - a.rating;
  });
  console.log("⭐ Books sorted by rating:", booksByRating);
  console.log("⭐ Highest rated: " + booksByRating[0].title + " - Rating: " + booksByRating[0].rating);

  // TODO: find() - first book before 1950 - using book.year
  const oldBook = books.find(function (book) {
    return book.year < 1950;
  });
  console.log("📖 First book before 1950: " + oldBook.title + " - Year: " + oldBook.year);

  // TODO: reduce() - average pages - using book.pages
  const totalPages = books.reduce(function (sum, book) {
    return sum + book.pages;
  }, 0);
  const avgPages = Math.round((totalPages / books.length) * 10) / 10;
  console.log("📄 Average pages: " + avgPages + " pages");

  // TODO: Add authorName to each book using authorId - using book.authorId, author.id, author.name
  const booksWithAuthorName = books.map(function (book) {
    const matchedAuthor = authors.find(function (author) {
      return author.id === book.authorId;
    });
    // Add new property with dot notation
    book.authorName = matchedAuthor.name;
    return book;
  });
  console.log("✍️ Books with authorName:", booksWithAuthorName);

  // Look up author 6 in the authors collection from the root JSON object.
  const author6 = authors.find(function (author) {
    return author.id === 6;
  });
  console.log("✍️ Author 6: " + author6.name);

  // Use filter() to list titles they wrote - using book.authorId
  const booksByAuthor6 = booksWithAuthorName.filter(function (book) {
    return book.authorId === 6;
  });
  const titles = booksByAuthor6.map(function (book) {
    return book.title;
  });
  console.log("📚 Books by " + author6.name + ":", titles);

  // Filter the loans from the root JSON object for member 1.
  const loansForMember1 = loans.filter(function (loan) {
    return loan.memberId === 1;
  });
  console.log("📋 Loans for member 1:", loansForMember1);
  console.log("📋 Member 1 has borrowed " + loansForMember1.length + " book(s)");
}

main();