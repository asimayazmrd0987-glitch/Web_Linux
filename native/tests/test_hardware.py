import unittest
from unittest.mock import patch
from tools.hardware import diagnose, inspect


class HardwareTests(unittest.TestCase):
    def check(self, expected, **changes):
        base = dict(service='active', network='active', available=True,
                    radio='enabled', ports=False, devices=[])
        self.assertIn(expected, ' '.join(diagnose({**base, **changes})))

    def test_detection(self):
        self.check('inactive', service=None)
        self.check('Cannot list', available=False)
        self.check('radio is off', radio='disabled')
        self.check('possible modem port', ports=True)
        self.check('cannot confirm')

    def test_modem_states(self):
        for expected, state, reason, lock, network in [
            ('SIM absent', 'failed', 'sim-missing', None, None),
            ('Never guess', 'locked', None, 'sim-puk', None),
            ('Roaming', 'connected', None, None, 'roaming'),
            ('registration denied', 'enabled', None, None, 'denied'),
            ('APN', 'registered', None, None, 'home'),
            ('coverage', 'searching', None, None, 'searching'),
            ('disabled', 'disabled', None, None, None),
            ('Modem failed', 'failed', 'unknown', None, None),
            ('unavailable', None, None, None, None)
        ]:
            with self.subTest(state=state):
                self.check(expected, devices=[(state,reason,lock,network)])

    @patch('tools.hardware.read')
    def test_redaction(self, read):
        read.side_effect = ['active','active','/org/freedesktop/ModemManager1/Modem/3','enabled',
                            '{"modem":{"generic":{"state":"connected","equipment-identifier":"sensitive"}}}']
        result = inspect()
        self.assertNotIn('sensitive', str(result))
        self.assertIn('connected', diagnose(result)[0])
