import { getAllClinics } from "@/app/action/adminservice"
import Link from "next/link"

export default async function ClinicPage() {
  const clinics = await getAllClinics()

  return (
    <div>
      <h1>Clinics</h1>

      <ul>
        
          <li key={clinics.id}>
            {clinics.name} - {clinics.email}
          </li>

          <li>
            { clinics.code } -- { clinics.createdAt }
          </li>


          </ul>

          <ul>

          <li>
            User Count: { clinics.userCount }

            
          </li>

          <li> 
            appointment Count: { clinics.appointmentCount }
          </li>

          <li>

            Queue Count: { clinics.queueCount }
          </li>

          </ul>

     <br/>
     <br/>
      <br/>
      <br/>
      <Link href={'/dashboard'} className='btn btn-primary'> back to dashboard </Link>
    </div>

  )
}

