const fs = require('fs');
try {
    const data = JSON.parse(fs.readFileSync('profile_output.json', 'utf8'));
    console.log('User Name:', data.name);
    console.log('Borrowed Count:', data.borrowed ? data.borrowed.length : 'N/A');
    console.log('Reserved Count:', data.reserved ? data.reserved.length : 'N/A');
    console.log('Fine Amount:', data.fineAmount);
    if (data.reserved && data.reserved.length > 0) {
        console.log('Reserved Statuses:', data.reserved.map(t => t.status));
    }
} catch (e) {
    console.error('Error parsing JSON:', e.message);
}
