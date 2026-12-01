public class userService : IuserService
{
    private static readonly string[] names = 
             {
             "Aviva", "Libby", "Sari", "Michal", "Dasi", "Effy"
          };
    private static readonly string[] emails =
            {
                        "aviva@example.com", "libby@example.com", "sari@example.com", "michal@example.com", "dasi@example.com", "effy@example.com"
            };
    public List<user> users { get; }
    public userService()
    {
        users = Enumerable.Range(1, 5).Select(index => new user
        {
            name = names[Random.Shared.Next(names.Length)],
            email = emails[Random.Shared.Next(emails.Length)]
        }).ToList();

    }
    public List<user> GetAll() => users;
    public user Get(String name) => users.FirstOrDefault(u => u.name == name);
    public void Add(user user)
    {
        users.Add(user);
    }
    public bool Delete(String name)
    {
        var userToDelete = users.FirstOrDefault(u => u.name == name);
        if (userToDelete == null)
        {
            return false;
        }

        users.Remove(userToDelete);
        return true;
    }
    public void Update(String name, user updatedUser)
    {
        var userToUpdate = users.FirstOrDefault(u => u.name == name);
        if (userToUpdate != null)
        {
            users.Remove(userToUpdate);
            users.Add(updatedUser);
        }
    }
}