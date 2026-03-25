// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

contract BlockCreds {
    address public admin;

    struct Student {
        string name;
        string email;
        bool isRegistered;
    }

    struct Issuer {
        string name;
        bool isApproved;
        bool isRegistered;
    }

    struct Employer {
        string name;
        string company;
        bool isRegistered;
    }

    struct Credential {
        string hash;
        address student;
        address issuer;
        string ipfsHash;
        uint256 timestamp;
        bool isRevoked;
    }

    struct Job {
        string jobId;
        address employer;
        string title;
        string description;
        uint256 timestamp;
        bool isActive;
    }

    mapping(address => Student) public students;
    mapping(address => Issuer) public issuers;
    mapping(address => Employer) public employers;
    mapping(string => Credential) public credentials;
    mapping(string => Job) public jobs;

    event StudentRegistered(address indexed student, string name);
    event IssuerRegistered(address indexed issuer, string name);
    event IssuerApproved(address indexed issuer);
    event EmployerRegistered(address indexed employer, string company);
    event CredentialIssued(string indexed hash, address indexed student, address indexed issuer);
    event JobPosted(string indexed jobId, address indexed employer);

    constructor() {
        admin = msg.sender;
    }

    modifier onlyAdmin() {
        require(msg.sender == admin, "Only admin");
        _;
    }

    modifier onlyApprovedIssuer() {
        require(issuers[msg.sender].isApproved, "Not an approved issuer");
        _;
    }

    function registerStudent(string memory _name, string memory _email) public {
        students[msg.sender] = Student(_name, _email, true);
        emit StudentRegistered(msg.sender, _name);
    }

    function registerIssuer(string memory _name) public {
        issuers[msg.sender] = Issuer(_name, false, true);
        emit IssuerRegistered(msg.sender, _name);
    }

    function approveIssuer(address _issuer) public onlyAdmin {
        issuers[_issuer].isApproved = true;
        emit IssuerApproved(_issuer);
    }

    function registerEmployer(string memory _name, string memory _company) public {
        employers[msg.sender] = Employer(_name, _company, true);
        emit EmployerRegistered(msg.sender, _company);
    }

    function issueCredential(address _student, string memory _hash, string memory _ipfsHash) public onlyApprovedIssuer {
        require(students[_student].isRegistered, "Student not registered");
        require(bytes(credentials[_hash].hash).length == 0, "Credential hash already exists");

        credentials[_hash] = Credential({
            hash: _hash,
            student: _student,
            issuer: msg.sender,
            ipfsHash: _ipfsHash,
            timestamp: block.timestamp,
            isRevoked: false
        });

        emit CredentialIssued(_hash, _student, msg.sender);
    }

    function postJob(string memory _jobId, string memory _title, string memory _description) public {
        require(employers[msg.sender].isRegistered, "Employer not registered");
        
        jobs[_jobId] = Job({
            jobId: _jobId,
            employer: msg.sender,
            title: _title,
            description: _description,
            timestamp: block.timestamp,
            isActive: true
        });

        emit JobPosted(_jobId, msg.sender);
    }
}
