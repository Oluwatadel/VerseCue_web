import type {Metadata} from 'next';
import AccountDownloads from '../../../components/AccountDownloads';
import {getWindowsInstallerUrl,getAndroidInstallerUrl} from '../../../../lib/site-config';
export const dynamic='force-dynamic';
export const metadata:Metadata={title:'Your downloads | verseVIO'};
export default function DownloadsPage(){return <AccountDownloads windowsAvailable={!!getWindowsInstallerUrl()} androidAvailable={!!getAndroidInstallerUrl()}/>;}
