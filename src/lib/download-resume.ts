/** Downloads the current resume, keeping the file name the server sends. */
export async function downloadResume() {
  const response = await fetch('/api/resume/download', { cache: 'no-store' });
  if (!response.ok) {
    throw new Error('Failed to download resume');
  }
  const disposition = response.headers.get('Content-Disposition') ?? '';
  const fileName = /filename="([^"]+)"/.exec(disposition)?.[1] ?? 'Resume.pdf';

  const blob = await response.blob();
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.URL.revokeObjectURL(url);
}
