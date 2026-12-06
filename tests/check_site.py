from pathlib import Path
import unittest
ROOT = Path(__file__).resolve().parents[1]
class StaticSiteChecks(unittest.TestCase):
    def test_required_files_exist(self):
        for name in ("index.html", "style.css", "app.js", "Dockerfile"):
            with self.subTest(file=name):
                self.assertTrue((ROOT / name).is_file())
    def test_html_references_assets(self):
        html = (ROOT / "index.html").read_text(encoding="utf-8")
        self.assertIn('href="style.css"', html)
        self.assertIn('src="app.js"', html)
        self.assertIn('id="student-list"', html)
    def test_student_features_exist(self):
        js = (ROOT / "app.js").read_text(encoding="utf-8")
        for feature in ("localStorage", "startEdit", "deleteStudent", "renderStudents"):
            with self.subTest(feature=feature):
                self.assertIn(feature, js)
if __name__ == "__main__":
    unittest.main(verbosity=2)
