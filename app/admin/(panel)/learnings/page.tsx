import CertificatesEditor from '@/components/Admin/CertificatesEditor';
import { getCertificates } from '@/lib/content/store';

export default async function AdminCertificatesPage() {
  return <CertificatesEditor initial={await getCertificates()} />;
}
