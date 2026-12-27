#!/usr/bin/env python3
"""Read-only WWAN diagnosis. Never include subscriber or device identifiers."""
import json
import os
from pathlib import Path
import re
import subprocess
import sys


def read(*args):
    try:
        result = subprocess.run(args, capture_output=True, text=True, timeout=6,
                                env={**os.environ, 'LC_ALL': 'C'})
    except (OSError, subprocess.TimeoutExpired):
        return None
    return result.stdout.strip() if result.returncode == 0 else None


def inspect():
    service = read('systemctl', 'is-active', 'ModemManager')
    nm = read('systemctl', 'is-active', 'NetworkManager')
    listing = read('mmcli', '-L') if service == 'active' else None
    ids = re.findall(r'/Modem/(\d+)\b', listing or '')
    radio = read('nmcli', 'radio', 'wwan')
    candidates = list(Path('/sys/class/wwan').glob('*'))
    candidates += list(Path('/sys/class/usbmisc').glob('cdc-wdm*'))
    devices = []
    for index in ids:
        try:
            modem = json.loads(read('mmcli', '-m', index, '--output-json') or '{}').get('modem', {})
        except ValueError:
            modem = {}
        generic = modem.get('generic', {})
        devices.append((generic.get('state'), generic.get('state-failed-reason'),
                        generic.get('unlock-required'), modem.get('3gpp', {}).get('registration-state')))
    return dict(service=service, network=nm, radio=radio, available=listing is not None,
                ports=bool(candidates), devices=devices)


def diagnose(info):
    if info['service'] != 'active':
        return ['ModemManager is inactive or inaccessible. Check the service before diagnosing the hardware.']
    if not info['available']:
        return ['Cannot list modems. Check access to ModemManager and try again.']
    if info['radio'] == 'disabled':
        return ['Mobile radio is off. Check airplane mode, hardware switches and firmware radio settings.']
    if not info['devices']:
        if info['ports']:
            return ['A possible modem port exists, but no modem was recognized. Check firmware and driver support.']
        return ['No modem detected. A SIM tray alone cannot confirm a card. Check firmware settings, hardware inventory and Lenovo As-Built parts.']
    result = []
    for state, reason, lock, registration in info['devices']:
        if reason == 'sim-missing':
            tip = 'SIM absent. Shut down and check tray orientation.'
        elif state == 'locked' or lock in ('sim-pin', 'sim-puk'):
            tip = 'SIM locked. Ask the carrier for the correct code. Never guess the PIN or PUK.'
        elif state == 'connected':
            tip = 'Mobile data connected. Internet access has not been tested.'
        elif state == 'failed':
            tip = 'Modem failed. Check SIM compatibility, firmware and the device driver.'
        elif state == 'disabled':
            tip = 'Modem disabled. Review the mobile broadband switch in Network settings.'
        elif registration == 'denied':
            tip = 'Network registration denied. Check activation with your carrier.'
        elif registration in ('home', 'roaming') or state == 'registered':
            tip = 'Registered. Confirm the APN and data plan with your provider before connecting.'
        elif state in ('searching', 'enabled'):
            tip = 'No registration yet. Check coverage and network selection.'
        else:
            tip = 'Modem present. Status unavailable or changing. Retry after initialization.'
        if registration == 'roaming':
            tip += ' Roaming may incur additional charges.'
        result.append(tip)
    if info['network'] != 'active':
        result.append('NetworkManager unavailable. Check the service before creating a profile.')
    return result


if __name__ == '__main__':
    report = '\n\n'.join(diagnose(inspect()))
    if '--gui' in sys.argv:
        subprocess.run(['kdialog', '--title', 'Asim OS • Mobile broadband', '--msgbox', report], check=True)
    else:
        print(report)
