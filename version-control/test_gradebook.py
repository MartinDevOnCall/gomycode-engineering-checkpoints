import unittest

from gradebook import grade


class GradeTests(unittest.TestCase):
    def test_average(self):
        self.assertEqual(grade([75, 85]), (80, True))

    def test_boundary(self):
        self.assertEqual(grade([40, 60]), (50, True))
        self.assertFalse(grade([49.99])[1])

    def test_endpoints(self):
        self.assertEqual(grade([0, 100]), (50, True))

    def test_invalid_input(self):
        for scores in ([], [True], ["80"], [-1], [101], [float("nan")]):
            with self.subTest(scores=scores), self.assertRaises(ValueError):
                grade(scores)
