import "../style.css";
export const metadata = {
  title: "Studydeck | SWE131",
  description:
    "Practice Software Requirements Analysis exams with lecture references.",
};
export default function Layout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
