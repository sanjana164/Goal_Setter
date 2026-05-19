import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { decrypt } from '@/lib/auth';
import Sidebar from '@/components/Sidebar';
import LogoutOnUnload from '@/components/LogoutOnUnload';
import styles from './layout.module.css';

export default async function DashboardLayout({ children }) {
  const cookieStore = await cookies();
  const token = cookieStore.get('token')?.value;

  if (!token) {
    redirect('/login');
  }

  const user = await decrypt(token);

  if (!user) {
    redirect('/login');
  }

  return (
    <div className={styles.layout}>
      <LogoutOnUnload />
      <Sidebar user={user} />
      <main className={styles.main}>
        {children}
      </main>
    </div>
  );
}
