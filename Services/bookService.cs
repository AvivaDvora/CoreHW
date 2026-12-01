using System.Text.Json;
using hw;
using hw.Interfaces;

namespace hw.bookService;

public class bookService : IbookService
{
    private  string _filePath;
    List<book> books { get; }
    
    public bookService(IWebHostEnvironment _webHostEnvironment)
    {
      this._filePath = Path.Combine(_webHostEnvironment.ContentRootPath, "Data", "Books.js");

        using (var jsonFile = File.OpenText(_filePath))
        {
           books = JsonSerializer.Deserialize<List<book>>
                (jsonFile.ReadToEnd(),
                new JsonSerializerOptions
                {
                    PropertyNameCaseInsensitive = true
                });

        }
    }

    private void SaveChanges()
    {
        File.WriteAllText(_filePath, JsonSerializer.Serialize(books));
    }

    public List<book> GetAll() => books;

    public book Get(string name) => books.FirstOrDefault(book => book.name == name);

    public void Add(book book)
    {
        books.Add(book);
        SaveChanges();
    }

    public bool Delete(string name)
    {
        var bookToDelete = books.FirstOrDefault(book => book.name == name);
        if (bookToDelete == null)
        {
            return false;
        }

        books.Remove(bookToDelete);
        SaveChanges();
        return true;
    }

    public void Update(string name, book book)
    {
        var index = books.FindIndex(existingBook => existingBook.name == name);
        if (index >= 0)
        {
            books[index] = book;
            SaveChanges();
        }
    }

    private sealed class StoredBook
    {
        public string? name { get; set; }
        public int length { get; set; }
        public string? author { get; set; }
    }
}
