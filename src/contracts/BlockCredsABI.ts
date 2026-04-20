export const BlockCredsABI = [
  "function registerStudent(string memory _name, string memory _email) public",
  "function registerIssuer(string memory _name) public",
  "function approveIssuer(address _issuer) public",
  "function registerEmployer(string memory _name, string memory _company) public",
  "function issueCredential(address _student, string memory _hash, string memory _ipfsHash) public",
  "function postJob(string memory _jobId, string memory _title, string memory _description) public",
  "event StudentRegistered(address indexed student, string name)",
  "event IssuerRegistered(address indexed issuer, string name)",
  "event IssuerApproved(address indexed issuer)",
  "event EmployerRegistered(address indexed employer, string company)",
  "event CredentialIssued(string indexed hash, address indexed student, address indexed issuer)",
  "event JobPosted(string indexed jobId, address indexed employer)"
];
