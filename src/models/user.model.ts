
import mongoose, { Schema, Document } from "mongoose";

export interface IUser extends Document {
    name: string;
    username: string;
    email: string;
    password: string;
    bio?: string;
    profilePicture?: string;
    isEmailVerified: boolean;
    emailVerificationCode?: string;
emailVerificationExpires?: Date;
    isPrivate: boolean;
    followers: mongoose.Types.ObjectId[];
    following: mongoose.Types.ObjectId[];
    passwordResetCode?: string;
passwordResetExpires?: Date;
googleId?: string;
}

const userSchema = new Schema<IUser>(
    {
        name: {
            type: String,
            required: true,
            trim: true
        },

        username: {
            type: String,
            required: true,
            unique: true,
            trim: true
        },

        email: {
            type: String,
            required: true,
            unique: true,
            lowercase: true
        },

        password: {
            type: String,
            required: true,
            select: false
        },

        bio: {
            type: String,
            default: ""
        },

        profilePicture: {
            type: String,
            default: ""
        },

        isEmailVerified: {
            type: Boolean,
            default: false
        },
        emailVerificationCode: {
    type: String,
    default: null
},

emailVerificationExpires: {
    type: Date,
    default: null
},
passwordResetCode: {
    type: String,
    default: null
},

passwordResetExpires: {
    type: Date,
    default: null
},
googleId: { type: String, unique: true, sparse: true },

        isPrivate: {
            type: Boolean,
            default: false
        },

        followers: [{
            type: Schema.Types.ObjectId,
            ref: "User"
        }],

        following: [{
            type: Schema.Types.ObjectId,
            ref: "User"
        }]
    },
    {
        timestamps: true
    }
);

const User = mongoose.model<IUser>("User", userSchema);

export default User;
