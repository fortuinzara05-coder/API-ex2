// manipulate_api_data.js - Exercise 2: Manipulating Data from an API
// Run: node manipulate_api_data.js
const API_BASE_URL = "https://matthew-dean-brown.github.io/lifechoices_api";
let apiDataPromise;

async function fetchJSON(endpoint) {
  if (!apiDataPromise) {
    apiDataPromise = fetch(`${API_BASE_URL}/`).then(res => {
      if (!res.ok) throw new Error(`${res.status} for ${API_BASE_URL}/`);
      return res.json();
    });
  }

  const data = await apiDataPromise;
  const path = endpoint.split("?")[0];
  const [, resource, id] = path.split("/");
  const collection = data[resource];
  if (!Array.isArray(collection)) throw new Error(`No "${resource}" collection in API data`);
  return id ? collection.filter(item => String(item.id) === id) : collection;
}

function unwrap(d) {
  if (Array.isArray(d)) return d;
  if (!d || typeof d !== "object") return [];
  if (d.books) return d.books;
  if (d.authors) return d.authors;
  if (d.members) return d.members;
  if (d.loans) return d.loans;
  if (d.data) return Array.isArray(d.data) ? d.data : [d.data];
  return [d];
}

function getGenre(b) { return String(b.genre ?? b.Genre ?? b.category ?? "").toLowerCase(); }
function getRating(b) { return Number(b.rating ?? b.Rating ?? b.score ?? 0); }
function getYear(b) { return Number(b.year ?? b.published_year ?? b.publication_year ?? b.publishedYear ?? b.Year ?? 0); }
function getPages(b) { return Number(b.pages ?? b.Pages ?? b.pageCount ?? b.numPages ?? b.page_count ?? 0); }
function getAuthorId(b) { return b.authorId ?? b.author_id ?? b.authorID ?? b.authorid ?? null; }
function getAuthorName(a) { return a.name ?? a.authorName ?? a.fullName ?? a.Name ?? "Unknown Author"; }
function getLoanMemberId(l) { return l.memberId ?? l.member_id ?? l.memberID ?? l.member ?? null; }

async function main() {
  // Fetch all books + authors once
  const books = unwrap(await fetchJSON("/books"));
  const authors = unwrap(await fetchJSON("/authors"));
  console.log(`📚 Fetched ${books.length} books total`);
  console.log(`✍️ Fetched ${authors.length} authors`);

  // TODO: filter() - only Fantasy books
  const fantasyBooks = books.filter(b => getGenre(b) === "fantasy");
  console.log(`🧙 Found ${fantasyBooks.length} Fantasy books`);
  console.log("🧙 Fantasy Books (filter):", fantasyBooks);

  // TODO: sort() - by rating, highest first
  const booksByRating = [...books].sort((a, b) => getRating(b) - getRating(a));
  console.log("⭐ Books sorted by rating, highest first (sort):", booksByRating);
  if (booksByRating.length) console.log(`⭐ Highest rated: "${booksByRating[0].title}" - Rating: ${getRating(booksByRating[0])}`);

  // TODO: find() - first book before 1950
  const oldBook = books.find(b => getYear(b) < 1950 && getYear(b) > 0);
  if (oldBook) console.log(`📖 First book published before 1950 (find): "${oldBook.title}" - Year: ${getYear(oldBook)}`);
  else console.log("📖 First book published before 1950 (find): None found");

  // TODO: reduce() - average pages, 1 decimal place
  const totalPages = books.reduce((sum, b) => sum + getPages(b), 0);
  const avgPages = books.length ? Math.round((totalPages / books.length) * 10) / 10 : 0;
  console.log(`📄 Average number of pages (reduce): ${avgPages} pages`);
  console.log(`📄 Total pages: ${totalPages}, Total books: ${books.length}`);

  // TODO: Add authorName to each book using authorId
  const booksWithAuthorName = books.map(book => {
    const match = authors.find(a => String(a.id) === String(getAuthorId(book)));
    return { ...book, authorName: match ? getAuthorName(match) : (book.authorName || book.author || "Unknown Author") };
  });
  console.log("✍️ Books with authorName added:", booksWithAuthorName);

  // TODO: Fetch single author /authors/6 and filter books they wrote
  let author6 = authors.find(a => String(a.id) === "6");
  if (!author6) {
    try { const d = await fetchJSON("/authors/6"); const arr = unwrap(d); author6 = arr.find(a => String(a.id) === "6") || arr[0]; } catch {}
  }
  if (author6) {
    const name6 = getAuthorName(author6);
    console.log(`✍️ Single Author (id 6): ${name6}`, author6);
    const booksByAuthor6 = booksWithAuthorName.filter(b => String(getAuthorId(b)) === "6" || b.authorName === name6);
    const titles = booksByAuthor6.map(b => b.title);
    console.log(`📚 Books written by ${name6} (filter):`, titles);
    console.log(`📚 ${name6} wrote ${titles.length} book(s): ${titles.join(", ") || "None found"}`);
  } else console.log("❌ Author with id 6 not found");

  // TODO: Fetch loans for member 1 using query string /loans?memberId=1
  const allLoans = unwrap(await fetchJSON("/loans?memberId=1"));
  // Static API ignores query string, so filter ourselves to be correct
  const loansForMember1 = allLoans.filter(l => String(getLoanMemberId(l)) === "1");
  console.log("📋 Loans for memberId=1 (/loans?memberId=1):", loansForMember1);
  console.log(`📋 Member 1 has borrowed ${loansForMember1.length} book(s)`);
}

main().catch(e => console.error("❌ Error:", e.message));