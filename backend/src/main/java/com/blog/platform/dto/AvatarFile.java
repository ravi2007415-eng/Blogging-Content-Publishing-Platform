package com.blog.platform.dto;

public class AvatarFile {
    private final byte[] data;
    private final String contentType;

    public AvatarFile(byte[] data, String contentType) {
        this.data = data;
        this.contentType = contentType;
    }

    public byte[] data() { return data; }
    public String contentType() { return contentType; }
}
