using hw.Interfaces;
namespace hw.bookService;

public class bookService : IbookService
{
    private static readonly string[] authers = new[]
             {
             "Aviva", "Libby", "Sari", "Michal", "Dasi", "Effy"
          };
    private static readonly string[] name = new[]
            {
                        "Childrens", "The house", "Panic in air"
                    };
    public List<book> books { get; }

    public bookService()
    {


        books = Enumerable.Range(1, 5).Select(index => new book
        {
            name = name[Random.Shared.Next(name.Length)],
            length = Random.Shared.Next(1, 5555),
            auther = authers[Random.Shared.Next(authers.Length)]
        }).ToList();
    }


    public List<book> GetAll() => books;

    public book Get(String name) => books.FirstOrDefault(b => b.name == name);

    public void Add(book book)
    {
        books.Add(book);
    }

    public bool Delete(String name)
    {
        var bookToDelete = books.FirstOrDefault(b => b.name == name);
        if (bookToDelete == null)
        {
            return false;
        }

        books.Remove(bookToDelete);
        return true;
    }

    public void Update(String name, book book)
    {
        var index = books.FindIndex(b => b.name == name);
        if (index >= 0)
        {
            books[index] = book;
        }
    }
}
