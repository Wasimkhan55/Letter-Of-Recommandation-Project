const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("LoRRecommendation", function () {
  let contract, owner, faculty, student, other;

  beforeEach(async function () {
    [owner, faculty, student, other] = await ethers.getSigners();

    const LoRRecommendation = await ethers.getContractFactory("LoRRecommendation");
    contract = await LoRRecommendation.deploy();
    await contract.waitForDeployment();
  });

  it("sets the deployer as owner and default approver", async function () {
    expect(await contract.owner()).to.equal(owner.address);
    expect(await contract.authorizedApprovers(owner.address)).to.equal(true);
  });

  it("adds a student", async function () {
    await expect(contract.addStudent("Alice", "CS101", "alice@example.com"))
      .to.emit(contract, "StudentAdded")
      .withArgs(1, "Alice");

    const s = await contract.getStudent(1);
    expect(s.name).to.equal("Alice");
    expect(s.course).to.equal("CS101");
    expect(s.email).to.equal("alice@example.com");
    expect(s.status).to.equal(0); // NotRequested
  });

  it("lets anyone request a recommendation for an existing student", async function () {
    await contract.addStudent("Alice", "CS101", "alice@example.com");
    await expect(contract.requestRecommendation(1))
      .to.emit(contract, "RecommendationRequested")
      .withArgs(1);

    const s = await contract.getStudent(1);
    expect(s.status).to.equal(1); // Requested
  });

  it("reverts requestRecommendation for a non-existent student", async function () {
    await expect(contract.requestRecommendation(99)).to.be.revertedWith(
      "LoR: student does not exist"
    );
  });

  it("only authorized approvers can approve", async function () {
    await contract.addStudent("Alice", "CS101", "alice@example.com");
    await contract.requestRecommendation(1);

    await expect(
      contract.connect(other).approveRecommendation(1)
    ).to.be.revertedWith("LoR: caller is not an authorized approver");

    await expect(contract.approveRecommendation(1))
      .to.emit(contract, "RecommendationApproved")
      .withArgs(1, owner.address);

    const s = await contract.getStudent(1);
    expect(s.status).to.equal(2); // Approved
  });

  it("cannot approve a request that was never made", async function () {
    await contract.addStudent("Alice", "CS101", "alice@example.com");
    await expect(contract.approveRecommendation(1)).to.be.revertedWith(
      "LoR: no pending request for this student"
    );
  });

  it("owner can authorize and deauthorize approvers", async function () {
    await expect(contract.authorizeApprover(faculty.address))
      .to.emit(contract, "ApproverAuthorized")
      .withArgs(faculty.address);
    expect(await contract.authorizedApprovers(faculty.address)).to.equal(true);

    await contract.addStudent("Alice", "CS101", "alice@example.com");
    await contract.requestRecommendation(1);
    await expect(contract.connect(faculty).approveRecommendation(1)).to.not.be
      .reverted;

    await expect(contract.deauthorizeApprover(faculty.address))
      .to.emit(contract, "ApproverDeauthorized")
      .withArgs(faculty.address);
    expect(await contract.authorizedApprovers(faculty.address)).to.equal(false);
  });

  it("non-owner cannot authorize approvers", async function () {
    await expect(
      contract.connect(other).authorizeApprover(faculty.address)
    ).to.be.revertedWith("LoR: caller is not the owner");
  });
});
