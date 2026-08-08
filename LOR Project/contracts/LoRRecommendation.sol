// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;


contract LoRRecommendation {
    address public owner;

    enum RecommendationStatus { NotRequested, Requested, Approved }

    struct Student {
        string name;
        string course;
        string email;
        bool exists;
        RecommendationStatus status;
    }

    uint public studentCount;
    mapping(uint => Student) public students;
    mapping(address => bool) public authorizedApprovers;

    event StudentAdded(uint indexed studentId, string name);
    event RecommendationRequested(uint indexed studentId);
    event RecommendationApproved(uint indexed studentId, address indexed approver);
    event ApproverAuthorized(address indexed approver);
    event ApproverDeauthorized(address indexed approver);

    modifier onlyOwner() {
        require(msg.sender == owner, "LoR: caller is not the owner");
        _;
    }

    modifier onlyAuthorized() {
        require(authorizedApprovers[msg.sender], "LoR: caller is not an authorized approver");
        _;
    }

    modifier studentExists(uint studentId) {
        require(students[studentId].exists, "LoR: student does not exist");
        _;
    }

    constructor() {
        owner = msg.sender;
        authorizedApprovers[msg.sender] = true; // deployer is an approver by default
    }

    
    function addStudent(
        string memory name,
        string memory course,
        string memory email
    ) public returns (uint) {
        studentCount++;
        students[studentCount] = Student({
            name: name,
            course: course,
            email: email,
            exists: true,
            status: RecommendationStatus.NotRequested
        });

        emit StudentAdded(studentCount, name);
        return studentCount;
    }

    
    function requestRecommendation(uint studentId) public studentExists(studentId) {
        Student storage s = students[studentId];
        require(s.status == RecommendationStatus.NotRequested, "LoR: already requested or approved");
        s.status = RecommendationStatus.Requested;
        emit RecommendationRequested(studentId);
    }

    
    function approveRecommendation(uint studentId)
        public
        onlyAuthorized
        studentExists(studentId)
    {
        Student storage s = students[studentId];
        require(s.status == RecommendationStatus.Requested, "LoR: no pending request for this student");
        s.status = RecommendationStatus.Approved;
        emit RecommendationApproved(studentId, msg.sender);
    }

    
    function getStudent(uint studentId)
        public
        view
        studentExists(studentId)
        returns (
            string memory name,
            string memory course,
            string memory email,
            RecommendationStatus status
        )
    {
        Student memory s = students[studentId];
        return (s.name, s.course, s.email, s.status);
    }


    function authorizeApprover(address approver) public onlyOwner {
        authorizedApprovers[approver] = true;
        emit ApproverAuthorized(approver);
    }

    
    function deauthorizeApprover(address approver) public onlyOwner {
        authorizedApprovers[approver] = false;
        emit ApproverDeauthorized(approver);
    }
}
