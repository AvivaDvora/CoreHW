public interface IuserService
{
    List<user> GetAll();

    user Get(String name);

    void Add(user user);

    bool Delete(String name);

    void Update(String name, user user);
}