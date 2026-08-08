
export const CONTRACT_ADDRESS = "0xPasteYourDeployedContractAddressHere";


export const CONTRACT_ABI = [
  "function addStudent(string name, string course, string email) public returns (uint256)",
  "function requestRecommendation(uint256 studentId) public",
  "function approveRecommendation(uint256 studentId) public",
  "function getStudent(uint256 studentId) public view returns (string name, string course, string email, uint8 status)",
  "function authorizeApprover(address approver) public",
  "function deauthorizeApprover(address approver) public",
  "function owner() public view returns (address)",
  "function studentCount() public view returns (uint256)",
  "function authorizedApprovers(address) public view returns (bool)",
  "event StudentAdded(uint256 indexed studentId, string name)",
  "event RecommendationRequested(uint256 indexed studentId)",
  "event RecommendationApproved(uint256 indexed studentId, address indexed approver)"
];

export const STATUS_LABELS = ["Not Requested", "Requested", "Approved"];
