const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const { execFileSync } = require('child_process');
const axios = require('axios');
const { getPackInfo, getAllPackData } = require('@jackcooperdev/cmm/pack');
const { getEnginePath } = require('../utils/enviromentManager');


async function createProfileFromModpack(modpack) {

}

async function extractModpackDetails(modpack) {
    return new Promise(async (resolve, reject) => {
        try {

            let infoPayload = {
                version:'',
                loader:{
                    type:'',
                    version:''
                },
                modpackInfo: {
                    name:'',
                    modList:[]
                }
            }
            let mPackDetails = await getAllPackData(path.join(getEnginePath(),'modpacks',modpack));

            infoPayload.version = mPackDetails.versions.minecraft;
            infoPayload.loader.type = mPackDetails.versions.loader.type;
            infoPayload.loader.version = mPackDetails.versions.loader.version;
            infoPayload.modpackInfo.name = mPackDetails.name;
            infoPayload.modpackInfo.modList = mPackDetails.modList

            resolve(infoPayload)


        } catch (e) {
            reject(e);
        }
    })

}

function checkForExisting(name) {
    let expPath = path.join(getEnginePath(),'sessions',name,'profile.json');
    if (fs.existsSync(expPath)) {
        return true;
    } else {
        return false;
    }
}

function saveProfile(data) {
    try {
        let savePath = path.join(getEnginePath(),'sessions',data.name,'profile.json');
        fs.writeFileSync(savePath,JSON.stringify(data,null,2))
        return true;
    } catch (e) {
        return false;
    }
}

function getProfile(name) {
    try {
        let savePath = path.join(getEnginePath(),'sessions',name,'profile.json');
        let content = JSON.parse(fs.readFileSync(savePath))
        return content;
    } catch (e) {
        return false;
    }
}

module.exports= {extractModpackDetails, saveProfile, checkForExisting, getProfile}