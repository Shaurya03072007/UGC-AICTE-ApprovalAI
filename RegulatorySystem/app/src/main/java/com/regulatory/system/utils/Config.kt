package com.regulatory.system.utils

import android.content.Context
import com.regulatory.system.R

object Config {
    private var _serverIp: String? = null
    
    // Initialize this in MainActivity or Application class
    fun init(context: Context) {
        _serverIp = context.getString(R.string.server_ip)
    }

    val BASE_URL: String
        get() = "http://${_serverIp ?: "10.0.2.2"}:8000/" // Default fallback
}
