const { DataTypes, Model } = require("sequelize");
const { sequelize } = require("../../config/db.config");

class User extends Model {
    static getTableName() {
        return "User";
    }
}

User.init(
    {
        user_id: {
            type: DataTypes.STRING,
            primaryKey: true,
            allowNull: false,
        },
        name: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        email: {
            type: DataTypes.STRING,
            allowNull: false,
            unique: true,
            validate: {
                isEmail: true,
            },
        },
        password: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        avatar: {
            type: DataTypes.STRING,
            allowNull: true,
            defaultValue: null,
        },
        game_state: {
            type: DataTypes.JSONB,
            allowNull: true,
            defaultValue: {},
        },
        additional_info: {
            type: DataTypes.JSONB,
            allowNull: true,
            defaultValue: {},
        },
        is_active: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: true,
        },
        is_deleted: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: false,
        },
        is_email_verified: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: false,
        },
    },
    {
        sequelize,
        modelName: 'User',
        tableName: 'User',
        timestamps: true,
        paranoid: false,
    }
);

module.exports = User;
