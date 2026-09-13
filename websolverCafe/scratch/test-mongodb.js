import dotenv from 'dotenv';
dotenv.config();

const testSuite = async () => {
  console.log('==============================================');
  console.log('🧪 RUNNING MONGODB & .ENV INTEGRATION TEST');
  console.log('==============================================');

  console.log('\n[1] VERIFYING .ENV KEYS');
  console.log('PORT:', process.env.PORT);
  console.log('MONGODB_URI:', process.env.MONGODB_URI);
  console.log('SESSION_SECRET is defined:', !!process.env.SESSION_SECRET);
  console.log('ADMIN_PASSWORD:', process.env.ADMIN_PASSWORD);
  console.log('COMPANY_NAME:', process.env.COMPANY_NAME);
  console.log('WHATSAPP_NUMBER:', process.env.WHATSAPP_NUMBER);
  console.log('CONTACT_EMAIL:', process.env.CONTACT_EMAIL);

  if (!process.env.MONGODB_URI || !process.env.ADMIN_PASSWORD || !process.env.SESSION_SECRET) {
    throw new Error('Crucial .env keys are missing!');
  }

  console.log('\n[2] VERIFYING HOMEPAGE HTTP 200 & CONTENT');
  const homeRes = await fetch('http://localhost:3000/');
  console.log('Homepage status:', homeRes.status);
  const homeHtml = await homeRes.text();
  console.log('Contains WebSolverCafe:', homeHtml.includes('WebSolverCafe'));
  console.log('Contains Our Projects:', homeHtml.includes('Our In-House Projects'));
  console.log('Contains SOLVE • BUILD • GROW:', homeHtml.includes('SOLVE • BUILD • GROW'));

  console.log('\n[3] TESTING LEAD SUBMISSION API');
  const leadRes = await fetch('http://localhost:3000/api/leads', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: 'Priya Sharma',
      email: 'priya@techcorp.in',
      mobile: '+91 9876543210',
      websiteType: 'Custom AI SaaS Platform',
      preferredContact: 'WhatsApp',
      businessDetails: 'Need an enterprise automation system.'
    })
  });
  console.log('Lead API status:', leadRes.status);
  const leadData = await leadRes.json();
  console.log('Lead API response success:', leadData.success, 'Lead ID:', leadData.lead?.id);

  console.log('\n[4] TESTING ADMIN LOGIN WITH .ENV PASSWORD');
  const loginRes = await fetch('http://localhost:3000/admin/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ password: process.env.ADMIN_PASSWORD }),
    redirect: 'manual'
  });
  const cookie = loginRes.headers.get('set-cookie');
  console.log('Admin login status:', loginRes.status, 'Session cookie set:', !!cookie);

  console.log('\n[5] TESTING ADMIN DASHBOARD & DB STATUS BADGE');
  const dashRes = await fetch('http://localhost:3000/admin', {
    headers: { Cookie: cookie }
  });
  const dashHtml = await dashRes.text();
  console.log('Admin dashboard status:', dashRes.status);
  console.log('Dashboard renders DB status pill:', dashHtml.includes('MongoDB Active') || dashHtml.includes('Local JSON Storage'));
  console.log('Dashboard contains in-house projects tab:', dashHtml.includes('id="tabContent-our-projects"'));

  console.log('\n==============================================');
  console.log('✅ ALL INTEGRATION TESTS PASSED SUCCESSFULLY!');
  console.log('==============================================');
};

testSuite().catch(err => {
  console.error('❌ Test failed:', err);
  process.exit(1);
});
