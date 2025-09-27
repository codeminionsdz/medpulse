import { AdminLogin } from '../admin-login';

export default function AdminLoginExample() {
  return (
    <div className="h-96">
      <AdminLogin
        onLogin={(password) => console.log('Login attempt with password:', password)}
        error={undefined}
      />
    </div>
  );
}