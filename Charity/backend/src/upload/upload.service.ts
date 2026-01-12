import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';
import  FormData from 'form-data';

@Injectable()
export class UploadService {
  constructor(private configService: ConfigService) {}

  // 核心功能：上传文件到 IPFS
  async uploadFile(file: Express.Multer.File) {
    if (!file) {
      throw new HttpException('No file provided', HttpStatus.BAD_REQUEST);
    }

    const url = `https://api.pinata.cloud/pinning/pinFileToIPFS`;
    
    // 构造表单数据
    const formData = new FormData();
    // file.buffer 是文件的二进制数据，file.originalname 是文件名
    formData.append('file', file.buffer, file.originalname);

    try {
      const response = await axios.post(url, formData, {
        headers: {
          // 这里的 headers 很关键，包含 api key 和 boundary
          ...formData.getHeaders(), 
          pinata_api_key: this.configService.get('PINATA_API_KEY'),
          pinata_secret_api_key: this.configService.get('PINATA_SECRET_KEY'),
        },
        maxContentLength: Infinity,
        maxBodyLength: Infinity,
      });

      // Pinata 返回的数据里包含 IpfsHash (即 CID)
      return {
        success: true,
        cid: response.data.IpfsHash,
        url: `https://gateway.pinata.cloud/ipfs/${response.data.IpfsHash}`
      };
    } catch (error) {
      console.error('IPFS Upload Error:', error);
      throw new HttpException('Failed to upload to IPFS', HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  // 进阶功能：上传 JSON 元数据 (用于把标题、描述和图片CID打包)
  async uploadJSON(data: any) {
    const url = `https://api.pinata.cloud/pinning/pinJSONToIPFS`;
    try {
      const response = await axios.post(url, data, {
        headers: {
            pinata_api_key: this.configService.get('PINATA_API_KEY'),
            pinata_secret_api_key: this.configService.get('PINATA_SECRET_KEY'),
        },
      });
      return {
        success: true,
        cid: response.data.IpfsHash,
        url: `https://gateway.pinata.cloud/ipfs/${response.data.IpfsHash}`
      };
    } catch (error) {
        throw new HttpException('Failed to upload JSON', HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }
}