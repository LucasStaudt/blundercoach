import io
import unittest
from unittest.mock import patch
from urllib.error import HTTPError

from sync_fide import CODES, download, parse


def player(pid, fed="BRA", rating=1500, flag="", name="Silva, Ana"):
    return (f"<player><fideid>{pid}</fideid><country>{fed}</country><name>{name}</name>"
            f"<rating>{rating}</rating><rapidrating>3000</rapidrating><title>GM</title>"
            f"<flag>{flag}</flag></player>")


def stream(content):
    return io.BytesIO(("<playerslist>" + content + "</playerslist>").encode())


class ImportTests(unittest.TestCase):
    def test_active_only(self):
        xml = player(1, "CHN", 2800, name="Wei, Yi") + player(2, flag="wi", rating=2900)
        xml += player(3, rating=2770, flag="w")
        xml += "".join(player(i, code, 2600) for i, code in enumerate(CODES, 4))
        xml += "".join(player(i) for i in range(1000, 11000))
        result = parse(stream(xml))
        self.assertEqual(len(result["world"]), 100)
        self.assertEqual(result["world"][0]["name"], "GM Wei Yi")
        self.assertEqual(result["world"][1]["name"], "GM Ana Silva")
        self.assertEqual(len(result["countries"]["BR"]), 3)
        self.assertEqual(len(result["national"]["BR"]), 100)
        self.assertEqual(result["national"]["BR"][:3], result["countries"]["BR"])
        self.assertEqual(result["countries"]["BR"][0]["rating"], 2770)

    def test_reject_partial(self):
        with self.assertRaisesRegex(ValueError, "Incomplete"):
            parse(stream(player(1)))

    def test_duplicate(self):
        with self.assertRaisesRegex(ValueError, "duplicate"):
            parse(stream(player(1) * 2))

    @patch("sync_fide.urlopen")
    def test_cached(self, fetch):
        fetch.side_effect = HTTPError("url", 304, "Unchanged", {}, None)
        self.assertIsNone(download({"etag": "abc"}))
        self.assertEqual(fetch.call_args.args[0].get_header("If-none-match"), "abc")

    @patch("sync_fide.urlopen")
    def test_failed_download(self, fetch):
        fetch.side_effect = HTTPError("url", 503, "Unavailable", {}, None)
        with self.assertRaises(HTTPError):
            download({"etag": "abc"})
