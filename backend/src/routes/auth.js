// const express = require('express');
// const bcrypt = require('bcryptjs');
// const jwt = require('jsonwebtoken');
// const prisma = require('../prisma/client');
// const { authenticate } = require('../middleware/auth');

// const router = express.Router();

// const signToken = (payload) =>
//   jwt.sign(payload, process.env.JWT_SECRET, {
//     expiresIn: process.env.JWT_EXPIRES_IN || '7d',
//   });


// router.post('/login', async (req, res) => {
//   try {
//     const { username, password, email } = req.body;
//     const identifier = email || username;

//     if (!identifier || !password) {
//       return res.status(400).json({ message: 'Username and password are required' });
//     }

//     const user = await prisma.user.findUnique({
//       where: { email: identifier.toLowerCase() },
//     });

//     if (!user || !user.isActive) {
//       return res.status(401).json({ message: 'Invalid credentials' });
//     }

//     const isValid = await bcrypt.compare(password, user.passwordHash);
//     if (!isValid) {
//       return res.status(401).json({ message: 'Invalid credentials' });
//     }

//     const token = signToken({
//       id: user.id,
//       email: user.email,
//       role: user.role,
//       fullName: user.fullName,
//     });

//     res.json({
//       token,
//       user: {
//         id: user.id,
//         email: user.email,
//         fullName: user.fullName,
//         role: user.role,
//       },
//     });
//   } catch (err) {
//     console.error('Login error:', err);
//     res.status(500).json({ message: 'Server error during login' });
//   }
// });

// router.post('/applicant/register', async (req, res) => {
//   try {
//     const { fullName, email, password, phone, linkedinUrl } = req.body;

//     if (!fullName || !email || !password) {
//       return res.status(400).json({ message: 'Name, email and password are required' });
//     }

//     const normalizedEmail = email.toLowerCase();

//     let candidate = await prisma.candidate.findUnique({
//       where: { email: normalizedEmail },
//       include: { account: true },
//     });

//     if (candidate && !candidate.deletedAt) {
      
//       return res.status(409).json({ message: 'An account with this email already exists' });
//     }

//     if (candidate && candidate.deletedAt) {
      
//       if (candidate.account) {
//         await prisma.candidateAccount.delete({
//           where: { candidateId: candidate.id },
//         });
//       }
      
//       candidate = await prisma.candidate.update({
//         where: { id: candidate.id },
//         data: {
//           fullName,
//           phone: phone || null,
//           linkedinUrl: linkedinUrl || null,
//           deletedAt: null,  
//         },
//       });
//     } else {
      
//       candidate = await prisma.candidate.create({
//         data: {
//           fullName,
//           email: normalizedEmail,
//           phone: phone || null,
//           linkedinUrl: linkedinUrl || null,
//         },
//       });
//     }

//     const passwordHash = await bcrypt.hash(password, 12);
//     await prisma.candidateAccount.create({
//       data: {
//         candidateId: candidate.id,
//         email: candidate.email,
//         passwordHash,
//       },
//     });

//     const token = signToken({
//       id: candidate.id,
//       email: candidate.email,
//       role: 'CANDIDATE',
//       fullName: candidate.fullName,
//     });

//     res.status(201).json({
//       token,
//       user: {
//         id: candidate.id,
//         email: candidate.email,
//         fullName: candidate.fullName,
//         role: 'CANDIDATE',
//       },
//     });
//   } catch (err) {
//     console.error('Register error:', err);
//     res.status(500).json({ message: 'Server error' });
//   }
// });


// router.post('/applicant/login', async (req, res) => {
//   try {
//     const { email, password } = req.body;

//     if (!email || !password) {
//       return res.status(400).json({ message: 'Email and password required' });
//     }

    
    
    
    

    
    
    
//     const account = await prisma.candidateAccount.findUnique({
//       where: { email: email.toLowerCase() },
//       include: { candidate: true },
//     });

//     if (!account) {
//       return res.status(401).json({ message: 'Invalid credentials' });
//     }

    
//     if (account.candidate?.deletedAt) {
//       return res.status(401).json({ message: 'This account has been deleted' });
//     }

//     const isValid = await bcrypt.compare(password, account.passwordHash);
//     if (!isValid) {
//       return res.status(401).json({ message: 'Invalid credentials' });
//     }

//     const token = signToken({
//       id: account.candidate.id,
//       email: account.candidate.email,
//       role: 'CANDIDATE',
//       fullName: account.candidate.fullName,
//     });

//     res.json({
//       token,
//       user: {
//         id: account.candidate.id,
//         email: account.candidate.email,
//         fullName: account.candidate.fullName,
//         role: 'CANDIDATE',
//       },
//     });
//   } catch (err) {
//     console.error('Applicant login error:', err);
//     res.status(500).json({ message: 'Server error' });
//   }
// });


// router.get('/me', authenticate, async (req, res) => {
//   try {
//     if (req.user.role === 'CANDIDATE') {
//       const candidate = await prisma.candidate.findUnique({
//         where: { id: req.user.id },
//       });
//       return res.json({ ...candidate, role: 'CANDIDATE' });
//     }

//     const user = await prisma.user.findUnique({
//       where: { id: req.user.id },
//       select: { id: true, fullName: true, email: true, role: true, isActive: true },
//     });
//     res.json(user);
//   } catch (err) {
//     res.status(500).json({ message: 'Server error' });
//   }
// });


// router.patch('/candidate/profile', authenticate, async (req, res) => {
//   try {
//     if (req.user.role !== 'CANDIDATE') {
//       return res.status(403).json({ message: 'Only candidates can update profile' });
//     }

//     const { fullName, phone, linkedinUrl, skills } = req.body;

    
//     const updated = await prisma.candidate.update({
//       where: { id: req.user.id },
//       data: {
//         ...(fullName && { fullName }),
//         ...(phone !== undefined && { phone }),
//         ...(linkedinUrl !== undefined && { linkedinUrl }),
//       },
//     });

    
//     if (skills && Array.isArray(skills)) {
      
//       await prisma.candidateSkill.deleteMany({
//         where: { candidateId: req.user.id },
//       });

      
//       for (const skillName of skills) {
//         if (!skillName.trim()) continue;

        
//         let skill = await prisma.skill.findUnique({
//           where: { name: skillName.trim() },
//         });

//         if (!skill) {
//           skill = await prisma.skill.create({
//             data: { name: skillName.trim() },
//           });
//         }

        
//         await prisma.candidateSkill.create({
//           data: {
//             candidateId: req.user.id,
//             skillId: skill.id,
//           },
//         });
//       }
//     }

//     res.json({
//       id: updated.id,
//       fullName: updated.fullName,
//       email: updated.email,
//       phone: updated.phone,
//       linkedinUrl: updated.linkedinUrl,
//       skillsSaved: skills?.length || 0,
//     });
//   } catch (err) {
//     console.error('Update profile error:', err);
//     res.status(500).json({ message: 'Failed to update profile' });
//   }
// });
// router.delete('/candidate/account', authenticate, async (req, res) => {
//   try {
//     if (req.user.role !== 'CANDIDATE') {
//       return res.status(403).json({ message: 'Only candidates can delete their own account' });
//     }

    
//     const applications = await prisma.application.findMany({
//       where: { candidateId: req.user.id, deletedAt: null },
//       include: { interviews: true },
//     });

    
//     for (const app of applications) {
//       for (const interview of app.interviews) {
//         await prisma.interview.update({
//           where: { id: interview.id },
//           data: { status: 'CANCELLED' },
//         }).catch(() => {});
//       }

      
//       await prisma.application.update({
//         where: { id: app.id },
//         data: { 
//           deletedAt: new Date(),
//           status: 'REJECTED',
//         },
//       }).catch(() => {});
//     }

    
//     await prisma.candidate.update({
//       where: { id: req.user.id },
//       data: { deletedAt: new Date() },
//     });

//     res.json({ message: 'Account and all data deleted successfully' });
//   } catch (err) {
//     console.error('Self delete error:', err);
//     res.status(500).json({ message: 'Failed to delete account' });
//   }
// });

// router.post('/recruiter/create', authenticate, async (req, res) => {
//   try {
//     if (req.user.role !== 'ADMIN') {
//       return res.status(403).json({ message: 'Only admins can create recruiter accounts' });
//     }

//     const { fullName, email, password } = req.body;

//     if (!fullName || !email || !password) {
//       return res.status(400).json({ message: 'Name, email and password are required' });
//     }

//     const existing = await prisma.user.findUnique({
//       where: { email: email.toLowerCase() },
//     });

//     if (existing) {
//       return res.status(409).json({ message: 'Email already exists' });
//     }

//     const passwordHash = await bcrypt.hash(password, 12);
//     const recruiter = await prisma.user.create({
//       data: {
//         fullName,
//         email: email.toLowerCase(),
//         passwordHash,
//         role: 'RECRUITER',
//         isActive: true,
//       },
//     });

//     res.status(201).json({
//       id: recruiter.id,
//       fullName: recruiter.fullName,
//       email: recruiter.email,
//       role: recruiter.role,
//     });
//   } catch (err) {
//     console.error('Create recruiter error:', err);
//     res.status(500).json({ message: 'Failed to create recruiter' });
//   }
// });


// router.get('/recruiters', authenticate, async (req, res) => {
//   try {
//     if (req.user.role !== 'ADMIN') {
//       return res.status(403).json({ message: 'Only admins can view recruiters' });
//     }

//     const recruiters = await prisma.user.findMany({
//       where: { role: 'RECRUITER' },
//       select: { id: true, fullName: true, email: true, role: true, isActive: true, createdAt: true },
//     });

//     res.json(recruiters);
//   } catch (err) {
//     res.status(500).json({ message: 'Failed to fetch recruiters' });
//   }
// });


// router.patch('/recruiter/:id/deactivate', authenticate, async (req, res) => {
//   try {
//     if (req.user.role !== 'ADMIN') {
//       return res.status(403).json({ message: 'Only admins can deactivate recruiters' });
//     }

//     await prisma.user.update({
//       where: { id: req.params.id },
//       data: { isActive: false },
//     });

//     res.json({ message: 'Recruiter deactivated' });
//   } catch (err) {
//     res.status(500).json({ message: 'Failed to deactivate recruiter' });
//   }
// });

// router.patch('/recruiter/:id/activate', authenticate, async (req, res) => {
//   try {
//     if (req.user.role !== 'ADMIN') return res.status(403).json({ message: 'Only admins can activate recruiters' });
//     await prisma.user.update({ where: { id: req.params.id }, data: { isActive: true } });
//     res.json({ message: 'Recruiter activated' });
//   } catch (err) {
//     res.status(500).json({ message: 'Failed to activate recruiter' });
//   }
// });


// router.delete('/recruiter/:id/delete', authenticate, async (req, res) => {
//   try {
//     if (req.user.role !== 'ADMIN') return res.status(403).json({ message: 'Only admins can delete recruiters' });
//     await prisma.user.delete({ where: { id: req.params.id } });
//     res.json({ message: 'Recruiter deleted' });
//   } catch (err) {
//     res.status(500).json({ message: 'Failed to delete recruiter' });
//   }
// });

// router.delete('/candidate/:id/delete', authenticate, async (req, res) => {
//   try {
//     if (req.user.role !== 'ADMIN' && req.user.role !== 'RECRUITER') {
//       return res.status(403).json({ message: 'Not authorized' });
//     }

//     const candidateId = req.params.id;

//     const candidate = await prisma.candidate.findUnique({
//       where: { id: candidateId },
//       include: { account: true },
//     });

//     if (!candidate) {
//       return res.status(404).json({ message: 'Candidate not found' });
//     }

    
//     const applications = await prisma.application.findMany({
//       where: { candidateId, deletedAt: null },
//       include: { interviews: true },
//     });

//     for (const app of applications) {
//       for (const interview of app.interviews) {
//         await prisma.interview.update({
//           where: { id: interview.id },
//           data: { status: 'CANCELLED' },
//         }).catch(() => {});
//       }

//       await prisma.application.update({
//         where: { id: app.id },
//         data: { deletedAt: new Date(), status: 'REJECTED' },
//       }).catch(() => {});
//     }

    
//     if (candidate.account) {
//       await prisma.candidateAccount.delete({
//         where: { candidateId },
//       }).catch(() => {});
//     }

    
//     await prisma.candidate.update({
//       where: { id: candidateId },
//       data: { deletedAt: new Date() },
//     });

//     res.json({ message: 'Candidate deleted successfully' });
//   } catch (err) {
//     console.error('Admin delete candidate error:', err);
//     res.status(500).json({ message: 'Failed to delete candidate' });
//   }
// });
// module.exports = router;

const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const prisma = require('../prisma/client');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

const signToken = (payload) =>
  jwt.sign(payload, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });


// ─── Admin / User login ───────────────────────────────────────────────────────
router.post('/login', async (req, res) => {
  try {
    const { username, password, email } = req.body;
    const identifier = email || username;

    if (!identifier || !password) {
      return res.status(400).json({ message: 'Username and password are required' });
    }

    const user = await prisma.user.findUnique({
      where: { email: identifier.toLowerCase() },
    });

    if (!user || !user.isActive) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const isValid = await bcrypt.compare(password, user.passwordHash);
    if (!isValid) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const token = signToken({
      id: user.id,
      email: user.email,
      role: user.role,
      fullName: user.fullName,
    });

    res.json({
      token,
      user: {
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        role: user.role,
      },
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ message: 'Server error during login' });
  }
});


// ─── Applicant register ───────────────────────────────────────────────────────
router.post('/applicant/register', async (req, res) => {
  try {
    const { fullName, email, password, phone, linkedinUrl } = req.body;

    if (!fullName || !email || !password) {
      return res.status(400).json({ message: 'Name, email and password are required' });
    }

    const normalizedEmail = email.toLowerCase();

    let candidate = await prisma.candidate.findUnique({
      where: { email: normalizedEmail },
      include: { account: true },
    });

    if (candidate && !candidate.deletedAt) {
      return res.status(409).json({ message: 'An account with this email already exists' });
    }

    if (candidate && candidate.deletedAt) {
      // Reactivate deleted account
      if (candidate.account) {
        await prisma.candidateAccount.delete({ where: { candidateId: candidate.id } });
      }
      candidate = await prisma.candidate.update({
        where: { id: candidate.id },
        data: {
          fullName,
          phone: phone || null,
          linkedinUrl: linkedinUrl || null,
          deletedAt: null,
        },
      });
    } else {
      candidate = await prisma.candidate.create({
        data: {
          fullName,
          email: normalizedEmail,
          phone: phone || null,
          linkedinUrl: linkedinUrl || null,
        },
      });
    }

    const passwordHash = await bcrypt.hash(password, 12);
    await prisma.candidateAccount.create({
      data: {
        candidateId: candidate.id,
        email: candidate.email,
        passwordHash,
      },
    });

    const token = signToken({
      id: candidate.id,
      email: candidate.email,
      role: 'CANDIDATE',
      fullName: candidate.fullName,
    });

    res.status(201).json({
      token,
      user: {
        id: candidate.id,
        email: candidate.email,
        fullName: candidate.fullName,
        role: 'CANDIDATE',
      },
    });
  } catch (err) {
    console.error('Register error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});


// ─── Applicant login ──────────────────────────────────────────────────────────
router.post('/applicant/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password required' });
    }

    const account = await prisma.candidateAccount.findUnique({
      where: { email: email.toLowerCase() },
      include: { candidate: true },
    });

    if (!account) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    if (account.candidate?.deletedAt) {
      return res.status(401).json({ message: 'This account has been deleted' });
    }

    const isValid = await bcrypt.compare(password, account.passwordHash);
    if (!isValid) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const token = signToken({
      id: account.candidate.id,
      email: account.candidate.email,
      role: 'CANDIDATE',
      fullName: account.candidate.fullName,
    });

    res.json({
      token,
      user: {
        id: account.candidate.id,
        email: account.candidate.email,
        fullName: account.candidate.fullName,
        role: 'CANDIDATE',
      },
    });
  } catch (err) {
    console.error('Applicant login error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});


// ─── Get current user (GET /api/auth/me) ─────────────────────────────────────
// Returns ALL profile fields so frontend never needs localStorage
router.get('/me', authenticate, async (req, res) => {
  try {
    if (req.user.role === 'CANDIDATE') {
      const candidate = await prisma.candidate.findUnique({
        where: { id: req.user.id },
        include: {
          skills: {
            include: { skill: true },
          },
        },
      });

      if (!candidate) {
        return res.status(404).json({ message: 'Candidate not found' });
      }

      // Return a flat object the frontend can use directly
      return res.json({
        id: candidate.id,
        fullName: candidate.fullName,
        email: candidate.email,
        phone: candidate.phone || '',
        linkedinUrl: candidate.linkedinUrl || '',
        profilePhotoUrl: candidate.profilePhotoUrl || '',
        location: candidate.location || '',
        currentTitle: candidate.currentTitle || '',
        yearsOfExperience: candidate.yearsOfExperience || '',
        education: candidate.education || '',
        university: candidate.university || '',
        graduationYear: candidate.graduationYear || '',
        about: candidate.about || '',
        resumeFilename: candidate.resumeFilename || '',
        resumeText: candidate.resumeText || '',
        skills: candidate.skills.map((cs) => cs.skill.name),
        role: 'CANDIDATE',
      });
    }

    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: { id: true, fullName: true, email: true, role: true, isActive: true },
    });
    res.json(user);
  } catch (err) {
    console.error('GET /me error:', err);
    res.status(500).json({ message: 'Server error' });
  }
});


// ─── Update candidate profile (PATCH /api/auth/candidate/profile) ─────────────
// Now saves ALL fields — no more localStorage dependency
router.patch('/candidate/profile', authenticate, async (req, res) => {
  try {
    if (req.user.role !== 'CANDIDATE') {
      return res.status(403).json({ message: 'Only candidates can update profile' });
    }

    const {
      fullName,
      phone,
      linkedinUrl,
      location,
      currentTitle,
      yearsOfExperience,
      education,
      university,
      graduationYear,
      about,
      resumeText,
      resumeFilename,
      skills,
    } = req.body;

    // Build update data — only include fields that were sent
    const updateData = {};
    if (fullName !== undefined)           updateData.fullName = fullName;
    if (phone !== undefined)              updateData.phone = phone || null;
    if (linkedinUrl !== undefined)        updateData.linkedinUrl = linkedinUrl || null;
    if (location !== undefined)           updateData.location = location || null;
    if (currentTitle !== undefined)       updateData.currentTitle = currentTitle || null;
    if (yearsOfExperience !== undefined)  updateData.yearsOfExperience = yearsOfExperience || null;
    if (education !== undefined)          updateData.education = education || null;
    if (university !== undefined)         updateData.university = university || null;
    if (graduationYear !== undefined)     updateData.graduationYear = graduationYear || null;
    if (about !== undefined)              updateData.about = about || null;

    // Resume text — only update if provided (don't wipe on every save)
    if (resumeText !== undefined && resumeText !== null && resumeText.trim() !== '') {
      updateData.resumeText = resumeText;
      updateData.resumeExtractedAt = new Date();
    }
    if (resumeFilename !== undefined)     updateData.resumeFilename = resumeFilename || null;

    const updated = await prisma.candidate.update({
      where: { id: req.user.id },
      data: updateData,
    });

    // ── Handle skills ──────────────────────────────────────────────────────
    if (skills && Array.isArray(skills)) {
      // Remove all existing skills
      await prisma.candidateSkill.deleteMany({
        where: { candidateId: req.user.id },
      });

      // Re-add each skill (create if doesn't exist)
      for (const skillName of skills) {
        const trimmed = skillName.trim();
        if (!trimmed) continue;

        let skill = await prisma.skill.findUnique({ where: { name: trimmed } });
        if (!skill) {
          skill = await prisma.skill.create({ data: { name: trimmed } });
        }

        await prisma.candidateSkill.create({
          data: { candidateId: req.user.id, skillId: skill.id },
        });
      }
    }

    res.json({
      message: 'Profile updated successfully',
      id: updated.id,
      fullName: updated.fullName,
      email: updated.email,
    });
  } catch (err) {
    console.error('Update profile error:', err);
    res.status(500).json({ message: 'Failed to update profile' });
  }
});


// ─── Delete own account ───────────────────────────────────────────────────────
router.delete('/candidate/account', authenticate, async (req, res) => {
  try {
    if (req.user.role !== 'CANDIDATE') {
      return res.status(403).json({ message: 'Only candidates can delete their own account' });
    }

    const applications = await prisma.application.findMany({
      where: { candidateId: req.user.id, deletedAt: null },
      include: { interviews: true },
    });

    for (const app of applications) {
      for (const interview of app.interviews) {
        await prisma.interview.update({
          where: { id: interview.id },
          data: { status: 'CANCELLED' },
        }).catch(() => {});
      }

      await prisma.application.update({
        where: { id: app.id },
        data: { deletedAt: new Date(), status: 'REJECTED' },
      }).catch(() => {});
    }

    await prisma.candidate.update({
      where: { id: req.user.id },
      data: { deletedAt: new Date() },
    });

    res.json({ message: 'Account and all data deleted successfully' });
  } catch (err) {
    console.error('Self delete error:', err);
    res.status(500).json({ message: 'Failed to delete account' });
  }
});


// ─── Admin: create recruiter ──────────────────────────────────────────────────
router.post('/recruiter/create', authenticate, async (req, res) => {
  try {
    if (req.user.role !== 'ADMIN') {
      return res.status(403).json({ message: 'Only admins can create recruiter accounts' });
    }

    const { fullName, email, password } = req.body;

    if (!fullName || !email || !password) {
      return res.status(400).json({ message: 'Name, email and password are required' });
    }

    const existing = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
    if (existing) {
      return res.status(409).json({ message: 'Email already exists' });
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const recruiter = await prisma.user.create({
      data: {
        fullName,
        email: email.toLowerCase(),
        passwordHash,
        role: 'RECRUITER',
        isActive: true,
      },
    });

    res.status(201).json({
      id: recruiter.id,
      fullName: recruiter.fullName,
      email: recruiter.email,
      role: recruiter.role,
    });
  } catch (err) {
    console.error('Create recruiter error:', err);
    res.status(500).json({ message: 'Failed to create recruiter' });
  }
});


// ─── Admin: list recruiters ───────────────────────────────────────────────────
router.get('/recruiters', authenticate, async (req, res) => {
  try {
    if (req.user.role !== 'ADMIN') {
      return res.status(403).json({ message: 'Only admins can view recruiters' });
    }

    const recruiters = await prisma.user.findMany({
      where: { role: 'RECRUITER' },
      select: { id: true, fullName: true, email: true, role: true, isActive: true, createdAt: true },
    });

    res.json(recruiters);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch recruiters' });
  }
});


// ─── Admin: activate / deactivate / delete recruiter ─────────────────────────
router.patch('/recruiter/:id/deactivate', authenticate, async (req, res) => {
  try {
    if (req.user.role !== 'ADMIN') {
      return res.status(403).json({ message: 'Only admins can deactivate recruiters' });
    }
    await prisma.user.update({ where: { id: req.params.id }, data: { isActive: false } });
    res.json({ message: 'Recruiter deactivated' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to deactivate recruiter' });
  }
});

router.patch('/recruiter/:id/activate', authenticate, async (req, res) => {
  try {
    if (req.user.role !== 'ADMIN') {
      return res.status(403).json({ message: 'Only admins can activate recruiters' });
    }
    await prisma.user.update({ where: { id: req.params.id }, data: { isActive: true } });
    res.json({ message: 'Recruiter activated' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to activate recruiter' });
  }
});

router.delete('/recruiter/:id/delete', authenticate, async (req, res) => {
  try {
    if (req.user.role !== 'ADMIN') {
      return res.status(403).json({ message: 'Only admins can delete recruiters' });
    }
    await prisma.user.delete({ where: { id: req.params.id } });
    res.json({ message: 'Recruiter deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete recruiter' });
  }
});


// ─── Admin: delete candidate ──────────────────────────────────────────────────
router.delete('/candidate/:id/delete', authenticate, async (req, res) => {
  try {
    if (req.user.role !== 'ADMIN' && req.user.role !== 'RECRUITER') {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const candidateId = req.params.id;

    const candidate = await prisma.candidate.findUnique({
      where: { id: candidateId },
      include: { account: true },
    });

    if (!candidate) {
      return res.status(404).json({ message: 'Candidate not found' });
    }

    const applications = await prisma.application.findMany({
      where: { candidateId, deletedAt: null },
      include: { interviews: true },
    });

    for (const app of applications) {
      for (const interview of app.interviews) {
        await prisma.interview.update({
          where: { id: interview.id },
          data: { status: 'CANCELLED' },
        }).catch(() => {});
      }

      await prisma.application.update({
        where: { id: app.id },
        data: { deletedAt: new Date(), status: 'REJECTED' },
      }).catch(() => {});
    }

    if (candidate.account) {
      await prisma.candidateAccount.delete({ where: { candidateId } }).catch(() => {});
    }

    await prisma.candidate.update({
      where: { id: candidateId },
      data: { deletedAt: new Date() },
    });

    res.json({ message: 'Candidate deleted successfully' });
  } catch (err) {
    console.error('Admin delete candidate error:', err);
    res.status(500).json({ message: 'Failed to delete candidate' });
  }
});


module.exports = router;