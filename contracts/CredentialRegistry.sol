// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

/**
 * @title CredentialRegistry
 * @dev A smart contract for managing academic credentials and university authorizations.
 */
contract CredentialRegistry {
    address public admin;

    struct Issuer {
        string name;
        bool isApproved;
        bool isSuspended;
    }

    struct Credential {
        address issuer;
        address student;
        string ipfsHash;
        uint256 timestamp;
        bool isRevoked;
    }

    mapping(address => Issuer) public issuers;
    mapping(bytes32 => Credential) public credentials;
    
    event IssuerRegistered(address indexed issuer, string name);
    event IssuerApproved(address indexed issuer);
    event CredentialIssued(bytes32 indexed hash, address indexed issuer, address indexed student);
    event CredentialRevoked(bytes32 indexed hash);

    modifier仅限Admin() {
        require(msg.sender == admin, "Only admin can perform this action");
        _;
    }

    modifier仅限ApprovedIssuer() {
        require(issuers[msg.sender].isApproved && !issuers[msg.sender].isSuspended, "Not an authorized issuer");
        _;
    }

    constructor() {
        admin = msg.sender;
    }

    function registerIssuer(string memory _name) public {
        issuers[msg.sender] = Issuer(_name, false, false);
        emit IssuerRegistered(msg.sender, _name);
    }

    function approveIssuer(address _issuer) public仅限Admin {
        issuers[_issuer].isApproved = true;
        emit IssuerApproved(_issuer);
    }

    function issueCredential(address _student, string memory _ipfsHash) public仅限ApprovedIssuer returns (bytes32) {
        bytes32 credentialHash = keccak256(abi.encodePacked(msg.sender, _student, _ipfsHash, block.timestamp));
        
        credentials[credentialHash] = Credential({
            issuer: msg.sender,
            student: _student,
            ipfsHash: _ipfsHash,
            timestamp: block.timestamp,
            isRevoked: false
        });

        emit CredentialIssued(credentialHash, msg.sender, _student);
        return credentialHash;
    }

    function revokeCredential(bytes32 _hash) public {
        require(credentials[_hash].issuer == msg.sender, "Only the issuer can revoke");
        credentials[_hash].isRevoked = true;
        emit CredentialRevoked(_hash);
    }
}
