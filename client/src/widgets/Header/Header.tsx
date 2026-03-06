import { Link, NavLink } from "react-router-dom";
import { Button } from "../../shared/ui/Button";
import styles from "./Header.module.css";

export function Header() {
  return (
    <header className={styles.header}>
      <div className={styles.inner}>
        <Link to="/" className={styles.brand}>
          <div className={styles.logo} />
          <div className={styles.brandText}>
            <div className={styles.brandTitle}>Forms Lite</div>
            <div className={styles.brandSub}>Google Forms style</div>
          </div>
        </Link>

        <nav className={styles.nav}>
          <NavLink
            to="/"
            className={({ isActive }) =>
              [styles.navLink, isActive ? styles.navLinkActive : ""].join(" ")
            }
          >
            Home
          </NavLink>

          <Link to="/forms/new">
            <Button variant="primary">Create New Form</Button>
          </Link>
        </nav>
      </div>
    </header>
  );
}
