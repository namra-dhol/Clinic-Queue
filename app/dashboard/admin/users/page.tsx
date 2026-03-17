import { getAllUsers } from "@/app/action/adminservice"
import Link from "next/link"


export default async function UsersPage() {
    const users = await getAllUsers()

    return (
        <div>
            <h1>All Users</h1>

        

            <Link href={'/dashboard/admin/users/add'} className='btn btn-primary'> add users </Link>



            <ul>
                {users.map((user: any) => (
                    <li key={user.id}>
                        {user.name} - {user.role}
                    </li>
                ))}
            </ul>

            <br />
            <br />
            <br />
            <br />
            <Link href={'/dashboard'} className='btn btn-primary'> back to dashboard </Link>
        </div>


    )
}