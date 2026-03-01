import '../styles/AdminHeader.css';

interface AdminHeaderProps {
  title: string;
  description?: string;
}

export default function AdminHeader({ title, description }: AdminHeaderProps) {
  return (
    <div className="admin-header">
      <div className="header-content">
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
      <div className="header-time">
        <span>{new Date().toLocaleDateString('en-IN', { 
          year: 'numeric', 
          month: 'long', 
          day: 'numeric' 
        })}</span>
      </div>
    </div>
  );
}
